<template>
  <AbpPage title="AbpIdentity::OrganizationUnits">
    <template #toolbar><AbpPageToolbar :data="units" /></template>
    <p v-if="listFailed" role="alert">
      {{ localization.t('AbpUi::ErrorLoadingDatatable') }}
      <AbpButton variant="secondary" :disabled="treeLoading" @click="load">{{
        localization.t('AbpUi::Refresh')
      }}</AbpButton>
    </p>
    <div v-if="mayRead" class="abp-organization-layout">
      <section
        class="abp-organization-panel"
        :aria-label="localization.t('AbpIdentity::OrganizationTree')"
      >
        <div class="abp-organization-heading">
          <h2>{{ localization.t('AbpIdentity::OrganizationTree') }}</h2>
          <div class="abp-organization-heading__actions">
            <AbpButton
              v-if="mayManage"
              variant="secondary"
              outline
              size="sm"
              icon-class="bi bi-plus-lg"
              :aria-label="localization.t('AbpIdentity::AddRootUnit')"
              :title="localization.t('AbpIdentity::AddRootUnit')"
              :disabled="treeLoading"
              @click="show()"
            />
            <AbpButton
              variant="secondary"
              outline
              size="sm"
              icon-class="bi bi-arrow-clockwise"
              :aria-label="localization.t('AbpUi::Refresh')"
              :title="localization.t('AbpUi::Refresh')"
              :loading="treeLoading"
              @click="load"
            />
          </div>
        </div>
        <AbpSpinner v-if="treeLoading" />
        <OrganizationUnitTree
          :items="units"
          :selected-id="selectedId"
          :manageable="mayManage"
          :busy="treeLoading"
          @select="select"
          @edit="show($event)"
          @add="show(undefined, $event)"
          @move="operate('move', $event)"
          @move-users="operate('move-users', $event)"
          @move-to="moveTo"
          @remove="operate('delete', $event)"
        />
        <p v-if="!treeLoading && !units.length && !listFailed">
          {{ localization.t('AbpIdentity::NoOrganizationUnits') }}
        </p>
      </section>
      <section
        v-if="tabs.length"
        class="abp-organization-panel abp-organization-detail"
        :aria-label="localization.t('AbpIdentity::OrganizationUnit')"
      >
        <header v-if="selected" class="abp-organization-detail__heading">
          <span class="abp-organization-detail__icon" aria-hidden="true">
            <i class="bi bi-diagram-3" />
          </span>
          <div>
            <h2>{{ selected.displayName }}</h2>
            <p v-if="selectedPath && selectedPath !== selected.displayName">{{ selectedPath }}</p>
          </div>
        </header>
        <AbpTabList
          v-model="tab"
          :items="tabs"
          orientation="horizontal"
          :aria-label="localization.t('AbpIdentity::OrganizationUnit')"
        >
          <template #label="{ item }"
            >{{ localization.t(item.text)
            }}<span v-if="selected" class="abp-organization-count">
              {{
                item.name === 'members' ? selected.userCount : (selected.roles?.length ?? 0)
              }}</span
            ></template
          >
        </AbpTabList>
        <div role="tabpanel">
          <template v-if="selected">
            <AbpReplaceable
              v-if="tab === 'members' && mayMembers"
              :replaceable-key="OrganizationUnitComponentKeys.Members"
              :selected-organization-unit="selected"
              @added="load"
              @deleted="load"
            >
              <OrganizationMembers
                :selected-organization-unit="selected"
                @added="load"
                @deleted="load"
              />
            </AbpReplaceable>
            <AbpReplaceable
              v-else-if="tab === 'roles' && mayRoles"
              :replaceable-key="OrganizationUnitComponentKeys.Roles"
              :selected-organization-unit="selected"
              @added="load"
              @deleted="load"
            >
              <OrganizationRoles
                :selected-organization-unit="selected"
                @added="load"
                @deleted="load"
              />
            </AbpReplaceable>
          </template>
          <p v-else>
            {{
              localization.t(
                tab === 'roles'
                  ? 'AbpIdentity::SelectAnOrganizationUnitToSeeRoles'
                  : 'AbpIdentity::SelectAnOrganizationUnitToSeeMembers',
              )
            }}
          </p>
        </div>
      </section>
    </div>
    <AbpRecordModal
      :editor="editor"
      label="AbpIdentity::OrganizationUnits"
      create-title="AbpIdentity::NewOrganizationUnit"
      edit-title="AbpIdentity::EditOrganizationUnit"
      :save="save"
    >
      <AbpSpinner v-if="editorLoading" />
      <div v-else-if="editorLoadFailed" role="alert">
        <p>
          {{ localization.t('AbpUi::ErrorLoadingDatatable') }}
        </p>
        <AbpButton variant="secondary" @click="show(pendingUnit, pendingParent)">{{
          localization.t('AbpUi::Refresh')
        }}</AbpButton>
      </div>
      <form v-else-if="editor.form.value" ref="editorForm" novalidate @submit.prevent="save">
        <p v-if="pendingParent">
          {{
            localization.t(
              'AbpIdentity::OrganizationUnit:Parent{0}',
              pendingParent.displayName ?? '',
            )
          }}
        </p>
        <fieldset :disabled="editor.busy.value || !canSave">
          <AbpExtensibleForm :form="editor.form.value" :record="editor.editing.value" />
        </fieldset>
      </form>
      <template #footer="{ close }">
        <AbpButton variant="secondary" outline :disabled="editor.busy.value" @click="close">{{
          localization.t('AbpUi::Cancel')
        }}</AbpButton>
        <AbpButton
          v-if="writeFailed"
          variant="secondary"
          outline
          :disabled="editor.busy.value"
          @click="reloadEditor(close)"
          >{{ localization.t('AbpUi::Refresh') }}</AbpButton
        >
        <AbpButton :disabled="!canSave" :loading="editor.busy.value" @click="save">{{
          localization.t('AbpUi::Save')
        }}</AbpButton>
      </template>
    </AbpRecordModal>
    <OrganizationUnitOperationDialog
      v-if="operation"
      :mode="operation.mode"
      :unit="operation.unit"
      :initial-target-id="operation.targetId"
      @saved="load"
      @close="operation = undefined"
    />
  </AbpPage>
</template>
<script setup lang="ts">
import {
  AbpExtensibleForm,
  AbpPage,
  AbpPageToolbar,
  AbpRecordModal,
  AbpTabList,
  useRecordEditor,
  type RecordEditor,
} from '@lsw-abpvue/components';
import {
  AbpHttpError,
  AbpReplaceable,
  ConfigStateService,
  inject as injectAbp,
  useLocalization,
  usePermission,
} from '@lsw-abpvue/core';
import {
  OrganizationUnitService,
  type OrganizationUnitWithDetailsDto,
} from '@lsw-abpvue/identity-pro/proxy';
import {
  AbpButton,
  AbpSpinner,
  HttpErrorHandlerService,
  useToaster,
} from '@lsw-abpvue/theme-shared';
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { isUncertainWriteError } from '../utils/write-errors.js';
import {
  OrganizationUnitComponentKeys,
  OrganizationUnitPolicies,
} from '../models/organization-units.js';
import { ORGANIZATION_UNITS_PAGE } from '../tokens/organization-units-page.token.js';
import { OrganizationUnitsStateService } from '../services/organization-units-state.service.js';
import {
  getOrganizationUnitFormChanges,
  organizationUnitPath,
  organizationUnitRootIds,
  OrganizationUnitStateError,
  serializeOrganizationUnitCreate,
  serializeOrganizationUnitUpdate,
} from '../utils/organization-units.js';
import OrganizationMembers from './OrganizationMembers.vue';
import OrganizationRoles from './OrganizationRoles.vue';
import OrganizationUnitOperationDialog from './OrganizationUnitOperationDialog.vue';
import OrganizationUnitTree from './OrganizationUnitTree.vue';

const service = injectAbp(OrganizationUnitService);
const config = injectAbp(ConfigStateService);
const localization = useLocalization();
const permission = usePermission();
const collator = computed(
  () =>
    new Intl.Collator(localization.currentLang.value || 'en', {
      numeric: true,
      sensitivity: 'base',
    }),
);
const toaster = useToaster();
const httpErrors = injectAbp(HttpErrorHandlerService);
const units = shallowRef<OrganizationUnitWithDetailsDto[]>([]);
const selection = injectAbp(OrganizationUnitsStateService);
const selected = selection.getSelectedNode();
const selectedId = computed(() => selected.value?.id);
const selectedPath = computed(() =>
  selectedId.value ? organizationUnitPath(units.value, selectedId.value) : '',
);
const tab = ref('members');
const treeLoading = ref(false);
const listFailed = ref(false);
const editorLoading = ref(false);
const editorLoadFailed = ref(false);
const writeFailed = ref(false);
const pendingUnit = shallowRef<OrganizationUnitWithDetailsDto>();
const pendingParent = shallowRef<OrganizationUnitWithDetailsDto>();
const operation = shallowRef<{
  mode: 'move' | 'move-users' | 'delete';
  unit: OrganizationUnitWithDetailsDto;
  targetId?: string | undefined;
}>();
const mayRead = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    permission.isGranted(OrganizationUnitPolicies.Default),
);
const mayManage = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    permission.isGranted(
      `${OrganizationUnitPolicies.Default} && ${OrganizationUnitPolicies.ManageOU}`,
    ),
);
const mayMembers = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    permission.isGranted(
      `${OrganizationUnitPolicies.Default} && ${OrganizationUnitPolicies.ManageMembers}`,
    ),
);
const mayRoles = computed(
  () =>
    config.snapshot().currentUser.isAuthenticated &&
    permission.isGranted(
      `${OrganizationUnitPolicies.Default} && ${OrganizationUnitPolicies.ManageRoles}`,
    ),
);
const tabs = computed(() => [
  ...(mayMembers.value ? [{ name: 'members', text: 'AbpIdentity::Members' }] : []),
  ...(mayRoles.value ? [{ name: 'roles', text: 'AbpIdentity::Roles' }] : []),
]);
const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentUser.isAuthenticated,
    config.snapshot().currentTenant.id,
    config.snapshot().multiTenancy.userSharingStrategy,
  ]),
);
let treeRevision = 0;
let treeController: AbortController | undefined;
let editorRevision = 0;
let editorController: AbortController | undefined;
const editorForm = useTemplateRef<HTMLFormElement>('editorForm');
const editor: RecordEditor<OrganizationUnitWithDetailsDto> = useRecordEditor({
  identifier: OrganizationUnitComponentKeys.Units,
  reload: () => {
    void load();
  },
  create: createUnit,
  update: updateUnit,
  delete: id => service.delete(id),
  idOf: unit => unit.id,
  stampOf: unit => unit.concurrencyStamp,
  nameOf: unit => unit.displayName ?? '',
  deletionMessage: 'AbpIdentity::OrganizationUnitDeletionConfirmationMessage',
  providers: [
    {
      provide: ORGANIZATION_UNITS_PAGE,
      useValue: {
        add: (parent?: OrganizationUnitWithDetailsDto) => {
          void show(undefined, parent);
        },
        edit: (unit: OrganizationUnitWithDetailsDto) => show(unit),
        move: (unit: OrganizationUnitWithDetailsDto) => operate('move', unit),
        remove: (unit: OrganizationUnitWithDetailsDto) => operate('delete', unit),
        moveAllUsers: (unit: OrganizationUnitWithDetailsDto) => operate('move-users', unit),
      },
    },
  ],
});
const canSave = computed(
  () =>
    mayManage.value &&
    editor.open.value &&
    !editorLoading.value &&
    !editorLoadFailed.value &&
    !writeFailed.value &&
    !!editor.form.value,
);
async function load(): Promise<void> {
  treeController?.abort();
  const own = ++treeRevision;
  treeController = new AbortController();
  const current = treeController;
  treeLoading.value = true;
  try {
    if (!mayRead.value) {
      units.value = [];
      return;
    }
    const result = await service.getListAll({ signal: current.signal, skipHandleError: true });
    if (own !== treeRevision || current.signal.aborted) return;
    units.value = result.items;
    const roots = organizationUnitRootIds(units.value);
    selection.setSelectedUnit(
      units.value.find(unit => unit.id === selectedId.value) ??
        units.value
          .filter(unit => unit.id && roots.has(unit.id))
          .sort((first, second) =>
            collator.value.compare(first.displayName ?? '', second.displayName ?? ''),
          )[0],
    );
    listFailed.value = false;
  } catch {
    if (own === treeRevision && !current.signal.aborted) listFailed.value = true;
  } finally {
    if (own === treeRevision) treeLoading.value = false;
  }
}
function select(unit: OrganizationUnitWithDetailsDto): void {
  if (mayRead.value) selection.setSelectedUnit(unit);
}
function operate(
  mode: 'move' | 'move-users' | 'delete',
  unit: OrganizationUnitWithDetailsDto,
): void {
  if (mayManage.value && unit.id) operation.value = { mode, unit };
}
function moveTo(
  unit: OrganizationUnitWithDetailsDto,
  target: OrganizationUnitWithDetailsDto,
): void {
  if (mayManage.value && unit.id && target.id)
    operation.value = { mode: 'move', unit, targetId: target.id };
}
function resetEditor(): void {
  editorController?.abort();
  editorRevision += 1;
  editorLoading.value = false;
  editorLoadFailed.value = false;
  writeFailed.value = false;
  editor.form.value = undefined;
  editor.busy.value = false;
}
async function show(
  unit?: OrganizationUnitWithDetailsDto,
  parent?: OrganizationUnitWithDetailsDto,
): Promise<void> {
  if (!mayManage.value || editor.busy.value) return;
  resetEditor();
  pendingUnit.value = unit;
  pendingParent.value = parent;
  editor.editing.value = unit;
  editor.open.value = true;
  editorController = new AbortController();
  const current = editorController;
  const own = editorRevision;
  if (!unit && !parent) {
    editor.show();
    return;
  }
  editorLoading.value = true;
  try {
    const id = unit?.id ?? parent?.id;
    if (!id) {
      editorLoadFailed.value = true;
      return;
    }
    const fresh = await service.get(id, { signal: current.signal, skipHandleError: true });
    if (own !== editorRevision || current.signal.aborted || !editor.open.value) return;
    if (fresh.id !== id) {
      editorLoadFailed.value = true;
      return;
    }
    if (unit) editor.show({ ...fresh, extraProperties: { ...fresh.extraProperties } });
    else {
      pendingParent.value = fresh;
      editor.show();
    }
  } catch {
    if (own === editorRevision && !current.signal.aborted) editorLoadFailed.value = true;
  } finally {
    if (own === editorRevision) editorLoading.value = false;
  }
}
function createUnit(): Promise<OrganizationUnitWithDetailsDto> {
  const form = editor.form.value;
  if (!canSave.value || !form || editor.editing.value)
    throw new OrganizationUnitStateError(
      'The create form is unavailable. Reopen the organization unit editor.',
    );
  return service.create(
    serializeOrganizationUnitCreate(
      getOrganizationUnitFormChanges(form, undefined, editor.injector),
      pendingParent.value?.id ?? null,
    ),
    { signal: editorController?.signal, skipHandleError: true },
  );
}
function updateUnit(id: string): Promise<OrganizationUnitWithDetailsDto> {
  const form = editor.form.value;
  const record = editor.editing.value;
  if (!canSave.value || !form || !record || record.id !== id)
    throw new OrganizationUnitStateError(
      'The edit target changed. Reopen the organization unit editor.',
    );
  return service.update(
    id,
    serializeOrganizationUnitUpdate(
      record,
      getOrganizationUnitFormChanges(form, record, editor.injector),
    ),
    { signal: editorController?.signal, skipHandleError: true },
  );
}
async function save(): Promise<void> {
  const form = editor.form.value;
  if (!canSave.value || !form || editor.busy.value) return;
  if (!form.form.validate()) {
    await nextTick();
    editorForm.value?.querySelector<HTMLElement>('[aria-invalid="true"]:not([disabled])')?.focus();
    return;
  }
  const own = editorRevision;
  editor.busy.value = true;
  try {
    const record = editor.editing.value;
    const saved = record?.id ? await updateUnit(record.id) : await createUnit();
    if (own !== editorRevision || !mayManage.value) return;
    selection.setSelectedUnit(saved);
    editor.open.value = false;
    toaster.success('AbpUi::SavedSuccessfully');
    void load();
  } catch (error) {
    if (own !== editorRevision || editorController?.signal.aborted) return;
    writeFailed.value = isUncertainWriteError(error);
    if (error instanceof AbpHttpError) await httpErrors.handle(error);
    else
      form.form.setServerErrors([
        { message: localization.t('AbpUi::ErrorLoadingDatatable'), members: [] },
      ]);
  } finally {
    if (own === editorRevision) editor.busy.value = false;
  }
}
async function reloadEditor(close: () => Promise<void>): Promise<void> {
  if (editor.busy.value) return;
  const unit = pendingUnit.value;
  const parent = pendingParent.value;
  const ownContext = context.value;
  await close();
  if (editor.open.value || context.value !== ownContext) return;
  await nextTick();
  await show(unit, parent);
}
watch(
  () => editor.open.value,
  open => {
    if (!open) resetEditor();
  },
);
watch(
  tabs,
  value => {
    if (!value.some(item => item.name === tab.value)) tab.value = value[0]?.name ?? '';
  },
  { immediate: true },
);
watch(
  [context, mayRead, mayManage],
  () => {
    editor.invalidate?.();
    units.value = [];
    selection.removeSelectedNode();
    operation.value = undefined;
    editor.open.value = false;
    resetEditor();
    void load();
  },
  { flush: 'sync' },
);
onBeforeUnmount(() => {
  treeRevision += 1;
  treeController?.abort();
  resetEditor();
  selection.removeSelectedNode();
});
void load();
</script>

<style scoped>
.abp-organization-layout {
  display: grid;
  grid-template-columns: minmax(17rem, 21rem) minmax(0, 1fr);
  height: clamp(18rem, calc(100dvh - 15rem), 60rem);
  border: 1px solid var(--bs-border-color);
  border-radius: var(--bs-border-radius-lg);
  background: var(--abp-surface, var(--bs-body-bg));
  box-shadow: var(--abp-shadow);
}
.abp-organization-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  padding: 1.25rem;
}
.abp-organization-panel:first-child {
  border-inline-end: 1px solid var(--bs-border-color);
}
.abp-organization-panel > .abp-organization-tree {
  flex: 1;
}
.abp-organization-detail > [role='tabpanel'] {
  flex: 1;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}
.abp-organization-heading,
.abp-organization-heading__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.abp-organization-heading {
  flex: 0 0 auto;
  justify-content: space-between;
  margin-bottom: 1rem;
}
.abp-organization-heading h2 {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
}
.abp-organization-heading__actions :deep(.btn) {
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
}
.abp-organization-detail__heading {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 0.875rem;
  margin-bottom: 1.5rem;
}
.abp-organization-detail__icon {
  display: grid;
  place-items: center;
  flex: 0 0 2.75rem;
  height: 2.75rem;
  border-radius: var(--bs-border-radius);
  background: var(--abp-accent-soft, var(--bs-tertiary-bg));
  color: var(--bs-primary);
  font-size: 1.25rem;
}
.abp-organization-detail__heading h2 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 600;
  overflow-wrap: anywhere;
}
.abp-organization-detail__heading p {
  margin: 0.25rem 0 0;
  color: var(--bs-secondary-color);
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}
.abp-organization-count {
  min-width: 1.5rem;
  padding: 0 0.375rem;
  border-radius: 1rem;
  background: var(--bs-tertiary-bg);
  font-size: 0.75rem;
  text-align: center;
}
.abp-organization-detail :deep(.abp-extensible-table),
.abp-organization-detail :deep(.abp-table-wrapper) {
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.abp-organization-detail :deep(.abp-extensible-table) {
  overflow: visible;
}
.abp-organization-detail :deep(.abp-table-toolbar) {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 0 0 1rem;
  background: var(--abp-surface, var(--bs-body-bg));
}
@media (max-width: 767.98px) {
  .abp-organization-layout {
    grid-template-columns: 1fr;
    height: auto;
  }
  .abp-organization-panel:first-child {
    height: min(28rem, 65dvh);
    border-inline-end: 0;
    border-bottom: 1px solid var(--bs-border-color);
  }
  .abp-organization-detail > [role='tabpanel'] {
    overflow: visible;
  }
}
</style>
