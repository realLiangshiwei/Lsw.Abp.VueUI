<template>
  <AbpReplaceable
    v-model:visible="visible"
    :replaceable-key="PermissionManagementComponents.ResourcePermissions"
    :resource-name="resourceName"
    :resource-key="resourceKey"
    :resource-display-name="resourceDisplayName"
    @saved="emit('saved')"
  >
    <AbpModal
      v-model:visible="visible"
      :busy="busy"
      :suppress-unsaved-changes-warning="!editing"
      size="lg"
    >
      <template #header
        >{{ $t('AbpPermissionManagement::ResourcePermissions')
        }}<span v-if="resourceDisplayName"> — {{ resourceDisplayName }}</span></template
      >
      <p v-if="loading" role="status">{{ $t('AbpUi::LoadingWithThreeDot') }}</p>
      <p v-else-if="failed" role="alert">
        {{ $t('AbpPermissionManagement::ErrorLoadingPermissions') }}
        <AbpButton variant="secondary" @click="load">{{ $t('AbpUi::Refresh') }}</AbpButton>
      </p>
      <template v-else-if="!editing">
        <AbpButton v-if="definitions.length && providers.length" @click="add">{{
          $t('AbpPermissionManagement::AddResourcePermission')
        }}</AbpButton>
        <p v-if="!definitions.length">
          {{ $t('AbpPermissionManagement::NoResourcePermissionFound') }}
        </p>
        <p v-else-if="!providers.length">
          {{ $t('AbpPermissionManagement::NoResourceProviderKeyLookupServiceFound') }}
        </p>
        <p v-if="!grants.length">{{ $t('AbpPermissionManagement::NoPermissionsAssigned') }}</p>
        <ul class="abp-resource-grants">
          <li v-for="grant in grants" :key="`${grant.providerName}:${grant.providerKey}`">
            <div>
              <strong>{{ grant.providerDisplayName || grant.providerKey }}</strong><small>{{
                grant.providerNameDisplayName || grant.providerName
              }}</small>
              <p>{{ grant.permissions?.map(item => item.displayName || item.name).join(', ') }}</p>
            </div>
            <AbpButton variant="secondary" :disabled="busy || unknown" @click="edit(grant)">{{
              $t('AbpUi::Edit')
            }}</AbpButton>
            <AbpButton
              variant="danger"
              outline
              :disabled="busy || unknown"
              @click="remove(grant)"
              >{{ $t('AbpUi::Delete') }}</AbpButton
            >
          </li>
        </ul>
      </template>
      <form v-else :id="formId" @submit.prevent="save">
        <template v-if="!existing">
          <AbpFormField :label="$t('AbpPermissionManagement::Provider')" required
            ><template #default="field"
              ><AbpSelect
                :id="field.id"
                v-model="providerName"
                :options="providerOptions"
                :disabled="busy || unknown" /></template
          ></AbpFormField>
          <AbpFormField :label="$t('AbpPermissionManagement::ResourcePermissionTarget')" required
            ><template #default="field"
              ><AbpTypeahead
                :id="field.id"
                :key="providerName"
                v-model="providerKey"
                v-model:display-value="providerLabel"
                :search="search"
                :disabled="busy || unknown || !providerName"
                :min-length="0"
                :placeholder="$t('AbpPermissionManagement::SearchProviderKey')" /></template
          ></AbpFormField>
        </template>
        <p v-else>{{ providerLabel }}</p>
        <AbpToggle
          :model-value="selected.length === editableDefinitions.length && selected.length > 0"
          :label="$t('AbpPermissionManagement::GrantAllResourcePermissions')"
          :disabled="busy || unknown"
          @update:model-value="
            selected = $event
              ? editableDefinitions.flatMap(item => (item.name ? [item.name] : []))
              : []
          "
        />
        <div class="abp-resource-options">
          <AbpToggle
            v-for="item in editableDefinitions"
            :key="item.name ?? item.displayName ?? ''"
            :model-value="Boolean(item.name && selected.includes(item.name))"
            :label="item.displayName || item.name"
            :disabled="busy || unknown"
            @update:model-value="toggle(item.name, Boolean($event))"
          />
        </div>
      </form>
      <p v-if="unknown" role="alert">
        {{ $t('AbpUi::ErrorLoadingDatatable') }}
        <AbpButton variant="secondary" @click="load">{{ $t('AbpUi::Refresh') }}</AbpButton>
      </p>
      <template #footer="{ close }">
        <AbpButton
          v-if="editing && !unknown"
          variant="secondary"
          :disabled="busy"
          @click="editing = false"
          >{{ $t('AbpUi::Cancel') }}</AbpButton
        >
        <AbpButton v-else variant="secondary" :disabled="busy" @click="close">{{
          $t('AbpUi::Close')
        }}</AbpButton>
        <AbpButton
          v-if="editing"
          type="submit"
          :form="formId"
          :loading="busy"
          :disabled="!canSave"
          >{{ $t('AbpUi::Save') }}</AbpButton
        >
      </template>
    </AbpModal>
  </AbpReplaceable>
</template>

<script setup lang="ts">
import {
  AbpHttpError,
  AbpReplaceable,
  ConfigStateService,
  inject,
  SessionStateService,
} from '@lsw-abpvue/core';
import {
  PermissionsService,
  type ResourcePermissionDefinitionDto,
  type ResourcePermissionGrantInfoDto,
  type ResourcePermissionWithProdiverGrantInfoDto,
  type ResourceProviderDto,
} from '@lsw-abpvue/permission-management/proxy';
import {
  AbpButton,
  AbpFormField,
  AbpModal,
  AbpSelect,
  AbpToggle,
  AbpTypeahead,
  ConfirmationService,
  ConfirmationStatus,
  HttpErrorHandlerService,
  ToasterService,
} from '@lsw-abpvue/theme-shared';
import { computed, onScopeDispose, ref, shallowRef, useId, watch } from 'vue';
import { PermissionManagementComponents } from '../enums/components.js';

const props = defineProps<{
  resourceName: string;
  resourceKey: string;
  resourceDisplayName?: string | undefined;
  contextKey?: string | undefined;
  signal?: AbortSignal | undefined;
}>();
const visible = defineModel<boolean>('visible', { default: false });
const emit = defineEmits<{ saved: [] }>();
const api = inject(PermissionsService);
const config = inject(ConfigStateService);
const session = inject(SessionStateService);
const errors = inject(HttpErrorHandlerService);
const confirmation = inject(ConfirmationService);
const toaster = inject(ToasterService);
const formId = useId();
const context = computed(() =>
  JSON.stringify([
    props.resourceName,
    props.resourceKey,
    props.contextKey,
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    session.getTenant()?.id,
    config.snapshot().auth.grantedPolicies,
  ]),
);
let lifetime = new AbortController();
const ownSignal = () =>
  props.signal ? AbortSignal.any([lifetime.signal, props.signal]) : lifetime.signal;
const definitions = shallowRef<ResourcePermissionDefinitionDto[]>([]);
const providerPermissions = shallowRef<ResourcePermissionWithProdiverGrantInfoDto[]>([]);
const providers = shallowRef<ResourceProviderDto[]>([]);
const grants = shallowRef<ResourcePermissionGrantInfoDto[]>([]);
const loading = ref(false);
const failed = ref(false);
const busy = ref(false);
const unknown = ref(false);
const editing = ref(false);
const existing = ref(false);
const providerName = ref('');
const providerKey = ref('');
const providerLabel = ref('');
const selected = ref<string[]>([]);
const editableDefinitions = computed(() => {
  if (existing.value) return providerPermissions.value;
  return definitions.value.filter(({ allowedProviders }) =>
    allowedProviders?.length ? allowedProviders.includes(providerName.value) : true,
  );
});
const canSave = computed(
  () =>
    !!providerKey.value &&
    !!providerName.value &&
    (existing.value || selected.value.length > 0) &&
    !loading.value &&
    !failed.value &&
    !busy.value &&
    !unknown.value,
);
const providerOptions = computed(() =>
  providers.value.flatMap(item =>
    item.name ? [{ value: item.name, label: item.displayName || item.name }] : [],
  ),
);
watch(providerName, () => {
  if (!existing.value) {
    const available = new Set(editableDefinitions.value.map(item => item.name));
    selected.value = selected.value.filter(name => available.has(name));
    providerKey.value = '';
    providerLabel.value = '';
  }
});

async function load(): Promise<void> {
  if (!visible.value || busy.value) return;
  lifetime.abort();
  lifetime = new AbortController();
  const signal = ownSignal();
  loading.value = true;
  failed.value = false;
  editing.value = false;
  try {
    const [definitionResult, providerResult, grantResult] = await Promise.all([
      api.getResourceDefinitions(props.resourceName, { signal }),
      api.getResourceProviderKeyLookupServices(props.resourceName, { signal }),
      api.getResource(props.resourceName, props.resourceKey, { signal }),
    ]);
    if (signal.aborted) return;
    definitions.value = definitionResult.permissions ?? [];
    providers.value = providerResult.providers ?? [];
    grants.value = grantResult.permissions ?? [];
    unknown.value = false;
  } catch {
    if (!signal.aborted) failed.value = true;
  } finally {
    if (!signal.aborted) loading.value = false;
  }
}

function add(): void {
  existing.value = false;
  providerName.value = providers.value[0]?.name ?? '';
  providerKey.value = '';
  providerLabel.value = '';
  selected.value = [];
  editing.value = true;
}
async function edit(grant: ResourcePermissionGrantInfoDto): Promise<void> {
  const signal = ownSignal();
  loading.value = true;
  try {
    const result = await api.getResourceByProvider(
      props.resourceName,
      props.resourceKey,
      grant.providerName ?? '',
      grant.providerKey ?? '',
      { signal },
    );
    if (signal.aborted) return;
    existing.value = true;
    providerName.value = grant.providerName ?? '';
    providerKey.value = grant.providerKey ?? '';
    providerLabel.value = grant.providerDisplayName || grant.providerKey || '';
    providerPermissions.value = result.permissions ?? [];
    selected.value =
      result.permissions?.flatMap(item => (item.isGranted && item.name ? [item.name] : [])) ?? [];
    editing.value = true;
  } catch {
    if (!signal.aborted) failed.value = true;
  } finally {
    if (!signal.aborted) loading.value = false;
  }
}
async function search(term: string, requestSignal: AbortSignal) {
  const signal = AbortSignal.any([ownSignal(), requestSignal]);
  const result = await api.searchResourceProviderKey(
    props.resourceName,
    providerName.value,
    term,
    1,
    { signal },
  );
  return signal.aborted
    ? []
    : (result.keys ?? []).flatMap(item =>
        item.providerKey
          ? [{ value: item.providerKey, label: item.providerDisplayName || item.providerKey }]
          : [],
      );
}
function toggle(name: string | undefined, value: boolean): void {
  if (name)
    selected.value = value
      ? [...new Set([...selected.value, name])]
      : selected.value.filter(item => item !== name);
}
async function mutate(action: (signal: AbortSignal) => Promise<void>): Promise<void> {
  if (busy.value || unknown.value) return;
  const signal = ownSignal();
  busy.value = true;
  try {
    await action(signal);
    if (signal.aborted) return;
    toaster.success('AbpUi::SavedSuccessfully');
    emit('saved');
    busy.value = false;
    await load();
  } catch (error) {
    if (!signal.aborted) {
      // Unknown responses require reading the grants again before another write.
      unknown.value =
        !(error instanceof AbpHttpError) ||
        error.status < 400 ||
        error.status >= 500 ||
        error.status === 408;
      if (error instanceof AbpHttpError) errors.handle(error);
    }
  } finally {
    if (!signal.aborted) busy.value = false;
  }
}
async function save(): Promise<void> {
  if (!canSave.value) return;
  const signal = ownSignal();
  if (
    !selected.value.length &&
    (await confirmation.warn(
      'AbpPermissionManagement::SaveWithoutAnyPermissionsWarningMessage',
    )) !== ConfirmationStatus.confirm
  )
    return;
  if (signal.aborted) return;
  await mutate(own =>
    api.updateResource(
      props.resourceName,
      props.resourceKey,
      {
        providerName: providerName.value,
        providerKey: providerKey.value,
        permissions: selected.value,
      },
      { signal: own, skipHandleError: true },
    ),
  );
}
async function remove(grant: ResourcePermissionGrantInfoDto): Promise<void> {
  const signal = ownSignal();
  if (
    busy.value ||
    unknown.value ||
    (await confirmation.warn(
      'AbpPermissionManagement::ResourcePermissionDeletionConfirmationMessage',
      grant.providerDisplayName || grant.providerKey,
    )) !== ConfirmationStatus.confirm ||
    signal.aborted
  )
    return;
  await mutate(own =>
    api.deleteResource(
      props.resourceName,
      props.resourceKey,
      grant.providerName ?? '',
      grant.providerKey ?? '',
      { signal: own, skipHandleError: true },
    ),
  );
}
watch(
  [visible, context],
  ([open], previous) => {
    lifetime.abort();
    lifetime = new AbortController();
    grants.value = [];
    definitions.value = [];
    providerPermissions.value = [];
    providers.value = [];
    selected.value = [];
    providerKey.value = '';
    providerLabel.value = '';
    editing.value = false;
    busy.value = false;
    if (previous?.[1] !== undefined && previous[1] !== context.value) visible.value = false;
    else if (open) void load();
  },
  { immediate: true, flush: 'sync' },
);
onScopeDispose(() => lifetime.abort());
</script>

<style scoped>
@import '../styles/style.css';
.abp-resource-grants {
  list-style: none;
  padding: 0;
  margin-top: 1rem;
}
.abp-resource-grants li {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid var(--bs-border-color, #dfe4ed);
}
.abp-resource-grants li > div {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.abp-resource-grants small {
  display: block;
  color: var(--bs-secondary-color, #68758b);
}
.abp-resource-grants p {
  margin: 0.4rem 0 0;
  font-size: 0.85rem;
}

@media (max-width: 500px) {
  .abp-resource-grants li {
    flex-wrap: wrap;
  }
  .abp-resource-grants li > div {
    flex-basis: 100%;
  }
}
</style>
