<template>
  <AbpPage title="AbpIdentity::Users">
    <template #toolbar><AbpPageToolbar :data="items" /></template>
    <p class="alert alert-info">This directory uses the module's contributed columns and fields.</p>
    <p v-if="preparing" role="status">Preparing the selected user…</p>
    <AbpExtensibleTable :data="items" :list="list" record-key="id" searchable />
    <AbpRecordModal
      :editor="editor"
      label="AbpIdentity::Users"
      create-title="AbpIdentity::NewUser"
      :save="save"
    >
      <AbpExtensibleForm
        v-if="editor.form.value"
        :form="editor.form.value"
        :record="editor.editing.value"
      />
      <fieldset :disabled="editor.busy.value">
        <legend class="h6">Roles</legend>
        <AbpToggle
          v-for="role in roles"
          :key="role.id ?? role.name ?? ''"
          :label="role.name"
          :model-value="chosenRoles.includes(role.name ?? '')"
          @update:model-value="toggleRole(role.name ?? '', $event === true)"
        />
      </fieldset>
    </AbpRecordModal>
    <AbpPermissionManagement
      v-if="permissionUser"
      v-model:visible="permissionsVisible"
      provider-name="U"
      :provider-key="permissionUser.id ?? ''"
      :entity-display-name="permissionUser.userName ?? ''"
    />
  </AbpPage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { ConfigStateService, inject, PermissionService, useListService } from '@lsw-abpvue/core';
import {
  AbpExtensibleForm,
  AbpExtensibleTable,
  AbpPage,
  AbpPageToolbar,
  AbpRecordModal,
  useRecordEditor,
} from '@lsw-abpvue/components';
import { IdentityComponents, USERS_PAGE } from '@lsw-abpvue/identity';
import {
  IdentityUserService,
  type IdentityRoleDto,
  type IdentityUserCreateDto,
  type IdentityUserDto,
  type IdentityUserUpdateDto,
} from '@lsw-abpvue/identity/proxy';
import { AbpPermissionManagement } from '@lsw-abpvue/permission-management';
import { AbpToggle } from '@lsw-abpvue/theme-shared';

const users = inject(IdentityUserService);
const config = inject(ConfigStateService);
const permission = inject(PermissionService);
const policyNames = [
  'AbpIdentity.Users',
  'AbpIdentity.Users.Create',
  'AbpIdentity.Users.Update',
  'AbpIdentity.Users.Delete',
  'AbpIdentity.Users.ManagePermissions',
] as const;
const can = (policy: string): boolean =>
  config.snapshot().currentUser.isAuthenticated &&
  permission.isGranted('AbpIdentity.Users') &&
  permission.isGranted(policy);
const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    policyNames.map(can),
  ]),
);
let controller = new AbortController();
const list = useListService({ persistKey: IdentityComponents.Users });
const { items, totalCount, error } = list.hookToQuery(async (query, signal) => {
  if (!can('AbpIdentity.Users')) return { items: [], totalCount: 0 };
  const own = controller;
  const result = await users.getList(query, { signal: AbortSignal.any([signal, own.signal]) });
  return own.signal.aborted ? { items: [], totalCount: 0 } : result;
});
const preparing = ref(false);
const roles = shallowRef<IdentityRoleDto[]>([]);
const chosenRoles = ref<string[]>([]);
const permissionUser = shallowRef<IdentityUserDto>();
const permissionsVisible = ref(false);
function writeSignal(policy: string): AbortSignal {
  if (!can(policy)) throw new Error('This user operation is no longer available.');
  return controller.signal;
}
const editor = useRecordEditor<IdentityUserDto>({
  identifier: IdentityComponents.Users,
  reload: () => list.get(),
  create: body =>
    users.create(body as unknown as IdentityUserCreateDto, {
      signal: writeSignal('AbpIdentity.Users.Create'),
    }),
  update: (id, body) =>
    users.update(id, body as unknown as IdentityUserUpdateDto, {
      signal: writeSignal('AbpIdentity.Users.Update'),
    }),
  delete: id => users.delete(id, { signal: writeSignal('AbpIdentity.Users.Delete') }),
  idOf: record => record.id,
  nameOf: record => record.userName ?? '',
  stampOf: record => record.concurrencyStamp,
  deletionMessage: 'AbpIdentity::UserDeletionConfirmationMessage',
  providers: [
    {
      provide: USERS_PAGE,
      useValue: {
        add: () => void prepare(),
        edit: (record: IdentityUserDto) => prepare(record),
        remove,
        managePermissions,
      },
    },
  ],
});
function retire(): void {
  controller.abort();
  controller = new AbortController();
  editor.invalidate?.();
  editor.editing.value = undefined;
  editor.form.value = undefined;
  preparing.value = false;
  roles.value = [];
  chosenRoles.value = [];
  permissionUser.value = undefined;
  permissionsVisible.value = false;
  items.value = [];
  totalCount.value = 0;
  error.value = null;
}
watch(
  context,
  () => {
    retire();
    list.get();
  },
  { flush: 'sync' },
);
onBeforeUnmount(() => {
  retire();
  controller.abort();
});
async function prepare(record?: IdentityUserDto): Promise<void> {
  const policy = record ? 'AbpIdentity.Users.Update' : 'AbpIdentity.Users.Create';
  if (!can(policy) || preparing.value || editor.busy.value) return;
  const own = controller;
  preparing.value = true;
  try {
    const available = await users.getAssignableRoles({ signal: own.signal });
    if (own.signal.aborted) return;
    if (record?.id) {
      const [detail, assigned] = await Promise.all([
        users.get(record.id, { signal: own.signal }),
        users.getRoles(record.id, { signal: own.signal }),
      ]);
      if (own.signal.aborted || !can(policy)) return;
      roles.value = available.items;
      chosenRoles.value = assigned.items.map(role => role.name ?? '');
      editor.show(detail);
    } else {
      roles.value = available.items;
      chosenRoles.value = available.items
        .filter(role => role.isDefault)
        .map(role => role.name ?? '');
      editor.show();
    }
  } catch {
    /* Keep the directory usable; framework handlers report the failure. */
  } finally {
    if (own === controller) preparing.value = false;
  }
}
async function remove(record: IdentityUserDto): Promise<void> {
  if (!can('AbpIdentity.Users.Delete') || preparing.value || editor.busy.value) return;
  const own = controller;
  preparing.value = true;
  try {
    await editor.remove(record);
  } finally {
    if (own === controller) preparing.value = false;
  }
}
function managePermissions(record: IdentityUserDto): void {
  if (!can('AbpIdentity.Users.ManagePermissions')) return;
  permissionUser.value = record;
  permissionsVisible.value = true;
}
function toggleRole(name: string, checked: boolean): void {
  chosenRoles.value = checked
    ? [...new Set([...chosenRoles.value, name])]
    : chosenRoles.value.filter(value => value !== name);
}
function save(): void {
  const policy = editor.editing.value ? 'AbpIdentity.Users.Update' : 'AbpIdentity.Users.Create';
  if (can(policy) && !editor.busy.value) void editor.save({ roleNames: [...chosenRoles.value] });
}
</script>
