<script setup lang="ts">
import {
  AbpHttpError,
  ConfigStateService,
  inject as injectAbp,
  useLocalization,
} from '@lsw-abpvue/core';
import {
  PermissionsService,
  type GetPermissionListResultDto,
} from '@lsw-abpvue/permission-management/proxy';
import { AbpTabList } from '@lsw-abpvue/components';
import {
  AbpButton,
  AbpInput,
  AbpModal,
  AbpSelect,
  AbpSpinner,
  AbpToggle,
  HttpErrorHandlerService,
  useToaster,
} from '@lsw-abpvue/theme-shared';
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import type { GroupedPermission } from '../models/permission.js';
import {
  changesBetween,
  checkboxState,
  flatten,
  INDENT_STEP,
  isGrantedElsewhere,
  isSelectAllDisabled,
  matchingGroups,
  setMany,
  toggle,
} from '../utils/permissions.js';

const props = withDefaults(
  defineProps<{
    /** `U` for a user, `R` for a role, or whatever a module registered. */
    providerName: string;
    /** Which user or role, as its id or name. */
    providerKey: string;
    /** What the heading names; the server's own answer is used when there is none. */
    entityDisplayName?: string | undefined;
    /** Leaves out the "granted by" markers next to an inherited permission. */
    hideBadges?: boolean | undefined;
  }>(),
  { entityDisplayName: undefined, hideBadges: false },
);

const visible = defineModel<boolean>('visible', { default: false });

const permissions = injectAbp(PermissionsService);
const configState = injectAbp(ConfigStateService);
const localization = useLocalization();
const toaster = useToaster();
const httpErrors = injectAbp(HttpErrorHandlerService);

const answer = shallowRef<GetPermissionListResultDto>();
const working = shallowRef<GroupedPermission[]>([]);
const original = shallowRef<GroupedPermission[]>([]);
const selectedGroup = ref('');
const filter = ref('');
const busy = ref(false);
const loading = ref(false);
const failed = ref(false);
let revision = 0;
let request: AbortController | undefined;

const groups = computed(() => matchingGroups(answer.value?.groups ?? [], filter.value));

const title = computed(() =>
  [
    localization.t('AbpPermissionManagement::Permissions'),
    props.entityDisplayName || answer.value?.entityDisplayName,
  ]
    .filter(Boolean)
    .join(' - '),
);

const shown = computed(() =>
  working.value.filter(permission => permission.groupName === selectedGroup.value),
);
const selectedGroupName = computed(
  () => groups.value.find(group => group.name === selectedGroup.value)?.displayName ?? '',
);

const allState = computed(() => checkboxState(working.value));
const groupState = computed(() => checkboxState(shown.value));
const allDisabled = computed(() => isSelectAllDisabled(working.value, props.providerName));
const groupDisabled = computed(() => isSelectAllDisabled(shown.value, props.providerName));

/** The group tabs, named the way `AbpTabList` names a tab. */
const tabs = computed(() =>
  groups.value.map(group => ({ name: group.name ?? '', displayName: group.displayName })),
);
const groupOptions = computed(() =>
  tabs.value.map(item => {
    const count = grantedCount(item.name);
    return {
      value: item.name,
      label: `${item.displayName ?? item.name}${count ? ` (${count})` : ''}`,
    };
  }),
);

function grantedCount(groupName: string): number {
  return working.value.filter(
    permission => permission.groupName === groupName && permission.isGranted,
  ).length;
}

function reset(): void {
  request?.abort();
  request = undefined;
  revision += 1;
  answer.value = undefined;
  original.value = [];
  working.value = [];
  selectedGroup.value = '';
  filter.value = '';
  failed.value = false;
  loading.value = false;
  busy.value = false;
}

async function load(): Promise<void> {
  reset();
  if (!visible.value) return;
  const current = revision;
  const operation = new AbortController();
  request = operation;
  loading.value = true;
  try {
    const result = await permissions.get(props.providerName, props.providerKey, {
      signal: operation.signal,
      skipHandleError: true,
    });
    if (current !== revision || operation.signal.aborted) return;
    answer.value = result;
    original.value = flatten(result.groups ?? []);
    working.value = original.value;
    selectedGroup.value = result.groups?.[0]?.name ?? '';
  } catch {
    if (current === revision && !operation.signal.aborted) failed.value = true;
  } finally {
    if (current === revision) loading.value = false;
  }
}

watch(
  [
    () => visible.value,
    () => props.providerName,
    () => props.providerKey,
    () => configState.snapshot().currentUser.id,
    () => configState.snapshot().currentUser.isAuthenticated,
    () => configState.snapshot().currentTenant.id,
    () => configState.snapshot().multiTenancy.userSharingStrategy,
  ],
  () => {
    void load();
  },
  { immediate: true, flush: 'sync' },
);
onBeforeUnmount(reset);

// A filter that hides the tab in front of you leaves you looking at nothing.
watch(groups, next => {
  if (!next.some(group => group.name === selectedGroup.value)) {
    selectedGroup.value = next[0]?.name ?? '';
  }
});

function setAllInGroup(): void {
  const names = new Set(shown.value.map(permission => permission.name ?? ''));
  const granting = !groupState.value.checked;
  working.value = setMany(working.value, names, granting, props.providerName);
}

function setAll(): void {
  const names = new Set(working.value.map(permission => permission.name ?? ''));
  const granting = !allState.value.checked;
  working.value = setMany(working.value, names, granting, props.providerName);
}

/**
 * Whether this change is about the person making it, which is the one case where the
 * application's own configuration has to be reloaded before the menu is right again.
 */
function changesCurrentUser(): boolean {
  const user = configState.getOne('currentUser').value;

  if (props.providerName === 'U') return user.id === props.providerKey;
  if (props.providerName === 'R') return user.roles.includes(props.providerKey);

  return false;
}

async function save(): Promise<void> {
  if (busy.value || loading.value || failed.value || !answer.value || !visible.value) return;
  const changed = changesBetween(original.value, working.value);
  if (changed.length === 0) {
    visible.value = false;
    return;
  }
  const current = revision;
  const operation = new AbortController();
  request = operation;
  const refreshCurrentUser = changesCurrentUser();
  busy.value = true;
  failed.value = false;
  let committed = false;
  try {
    await permissions.update(
      props.providerName,
      props.providerKey,
      { permissions: changed },
      {
        signal: operation.signal,
        skipHandleError: true,
      },
    );
    if (current !== revision || operation.signal.aborted) return;
    committed = true;
    // Closing resets the operation, so finish its effects before changing visibility.
    if (refreshCurrentUser) await configState.refreshAppState();
    if (current !== revision || operation.signal.aborted) return;
    toaster.success('AbpUi::SavedSuccessfully');
    visible.value = false;
  } catch (error) {
    if (current === revision && !operation.signal.aborted) {
      failed.value =
        committed ||
        !(
          error instanceof AbpHttpError &&
          error.status >= 400 &&
          error.status < 500 &&
          error.status !== 408
        );
      if (!committed && error instanceof AbpHttpError) await httpErrors.handle(error);
    }
  } finally {
    if (current === revision) busy.value = false;
  }
}
</script>

<template>
  <AbpModal
    v-model:visible="visible"
    size="lg"
    centered
    :busy="busy"
    suppress-unsaved-changes-warning
  >
    <template #header>
      <h2 class="h5 mb-0">{{ title }}</h2>
    </template>

    <AbpSpinner v-if="loading" />
    <div v-if="failed" role="alert">
      <p>
        {{ $t('AbpPermissionManagement::ErrorLoadingPermissions') }}
      </p>
      <AbpButton variant="secondary" :disabled="busy || loading" @click="load">{{
        $t('AbpUi::Refresh')
      }}</AbpButton>
    </div>

    <div v-if="!loading && answer" class="abp-permissions">
      <div class="abp-permissions__header">
        <div class="abp-permissions__search">
          <span class="abp-permissions__search-icon" aria-hidden="true" />
          <AbpInput
            v-model="filter"
            class="abp-permissions__filter"
            type="search"
            :aria-label="$t('AbpPermissionManagement::Filter')"
            :placeholder="$t('AbpPermissionManagement::Filter')"
          />
        </div>

        <AbpToggle
          class="abp-permissions__all"
          :model-value="allState.checked"
          :indeterminate="allState.indeterminate"
          :disabled="allDisabled"
          :label="$t('AbpPermissionManagement::SelectAllInAllTabs')"
          @update:model-value="setAll"
        />
      </div>

      <div class="abp-permissions__body">
        <div class="abp-permissions__groups">
          <h3 class="abp-permissions__group-title">
            {{ $t('AbpPermissionManagement::PermissionGroup') }}
          </h3>
          <div class="abp-permissions__group-selector">
            <AbpSelect
              :model-value="selectedGroup"
              :options="groupOptions"
              :aria-label="$t('AbpPermissionManagement::PermissionGroup')"
              @update:model-value="selectedGroup = String($event)"
            />
          </div>
          <AbpTabList
            v-model="selectedGroup"
            :items="tabs"
            :aria-label="$t('AbpPermissionManagement::PermissionGroup')"
          >
            <template #label="{ item }">
              <span class="abp-permissions__group-name">{{ item.displayName }}</span>
              <span v-if="grantedCount(item.name) > 0" class="abp-permissions__count">
                ({{ grantedCount(item.name) }})
              </span>
            </template>
          </AbpTabList>
        </div>

        <div class="abp-permissions__panel" role="tabpanel" :aria-label="selectedGroupName">
          <div v-if="shown.length" class="abp-permissions__panel-header">
            <h3 class="abp-permissions__panel-title">{{ selectedGroupName }}</h3>
            <AbpToggle
              class="abp-permissions__all"
              :model-value="groupState.checked"
              :indeterminate="groupState.indeterminate"
              :disabled="groupDisabled"
              :label="$t('AbpPermissionManagement::SelectAllInThisTab')"
              @update:model-value="setAllInGroup"
            />
          </div>

          <div class="abp-permissions__list">
            <p v-if="!shown.length" class="abp-permissions__empty">
              {{ $t('AbpUi::NoDataAvailableInDatatable') }}
            </p>
            <div
              v-for="permission in shown"
              :key="permission.name"
              class="abp-permissions__permission"
              :class="{ 'abp-permissions__permission--root': permission.depth === 0 }"
              :style="{ marginInlineStart: `${permission.depth * INDENT_STEP}px` }"
            >
              <AbpToggle
                :model-value="permission.isGranted"
                :disabled="isGrantedElsewhere(permission, providerName)"
                :label="permission.displayName"
                @update:model-value="working = toggle(working, permission.name ?? '')"
              />
              <div v-if="!hideBadges" class="abp-permissions__providers">
                <span
                  v-for="granted in permission.grantedProviders"
                  :key="`${granted.providerName}:${granted.providerKey}`"
                  class="abp-permissions__badge"
                >
                  {{ granted.providerName }}: {{ granted.providerKey }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer="{ close }">
      <AbpButton variant="secondary" outline :disabled="busy" @click="close">
        {{ $t('AbpUi::Cancel') }}
      </AbpButton>
      <AbpButton
        variant="primary"
        :loading="busy"
        :disabled="loading || !answer || failed"
        @click="save"
      >
        {{ $t('AbpUi::Save') }}
      </AbpButton>
    </template>
  </AbpModal>
</template>
