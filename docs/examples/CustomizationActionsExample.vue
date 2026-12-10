<template>
  <div data-demo="row-actions">
    <AbpPage title="Local user directory">
      <AbpExtensibleTable :data="items" :list="list" record-key="id" />
      <AbpRecordModal :editor="editor" label="User" create-title="New user" />
      <AbpToastHost />
      <AbpConfirmHost />
    </AbpPage>
  </div>
</template>

<script setup lang="ts">
import { onScopeDispose, ref } from 'vue';
import {
  ConfigStateService,
  createInjector,
  inject,
  LocalizationService,
  useListService,
} from '@lsw-abpvue/core';
import {
  AbpExtensibleTable,
  AbpPage,
  AbpRecordModal,
  EntityAction,
  EntityProp,
  ExtensionsService,
  FormProp,
  PropType,
  useRecordEditor,
  type RecordEditor,
} from '@lsw-abpvue/components';
import { IdentityComponents, USERS_PAGE } from '@lsw-abpvue/identity';
import type { IdentityUserDto } from '@lsw-abpvue/identity/proxy';
import { AbpConfirmHost, AbpToastHost, Validators } from '@lsw-abpvue/theme-shared';
import { userActions } from './user-actions';
import { userColumns } from './user-columns';

const identifier = IdentityComponents.Users;
const config = inject(ConfigStateService);
config.setState({
  ...config.snapshot(),
  auth: { grantedPolicies: { 'AbpIdentity.Users.Update': true } },
});
inject(LocalizationService).addLocalization([
  {
    culture: 'en',
    resources: [{ resourceName: 'AbpIdentity', texts: { 'DisplayName:Email': 'Email address' } }],
  },
]);
const registry = createInjector([]);
onScopeDispose(() => registry.destroy());
const extensions = registry.get(ExtensionsService);
const props = extensions.entityProps.get<IdentityUserDto>(identifier);
props.addContributor(list =>
  list.addManyTail(
    EntityProp.createMany<IdentityUserDto>([
      { name: 'userName', displayName: 'User name', type: PropType.String },
      { name: 'email', displayName: 'Email address', type: PropType.String },
      {
        name: 'status',
        displayName: 'Status',
        type: PropType.String,
        valueResolver: data => (data.record.isActive ? 'Active' : 'Inactive'),
      },
    ]),
  ),
);
for (const contribution of userColumns.entityPropContributors[identifier])
  props.addContributor(contribution);
for (const factory of [extensions.createFormProps, extensions.editFormProps]) {
  factory.get<IdentityUserDto>(identifier).addContributor(list =>
    list.addManyTail(
      FormProp.createMany<IdentityUserDto>([
        {
          name: 'userName',
          displayName: 'User name',
          type: PropType.String,
          validators: () => [Validators.required()],
        },
        {
          name: 'email',
          displayName: 'Email address',
          type: PropType.String,
          validators: () => [Validators.required(), Validators.email()],
        },
      ]),
    ),
  );
}
const actions = extensions.entityActions.get<IdentityUserDto>(identifier);
actions.addContributor(list =>
  list.addManyTail([
    EntityAction.create<IdentityUserDto>({
      text: 'AbpUi::Edit',
      action: data => editor.show(data.record),
    }),
    EntityAction.create<IdentityUserDto>({
      text: 'Delete',
      action: data => editor.remove(data.record),
    }),
  ]),
);
for (const contribution of userActions.entityActionContributors[identifier])
  actions.addContributor(contribution);

function user(id: string, userName: string, email: string, isActive: boolean): IdentityUserDto {
  return {
    id,
    userName,
    email,
    isActive,
    emailConfirmed: true,
    phoneNumberConfirmed: false,
    lockoutEnabled: false,
    accessFailedCount: 0,
    entityVersion: 0,
  };
}
const records = ref([
  user('1', 'alex', 'alex@example.test', true),
  user('2', 'jordan', 'jordan@example.test', false),
]);
const list = useListService({ maxResultCount: 5 });
const { items } = list.hookToQuery(async () => ({
  items: records.value,
  totalCount: records.value.length,
}));
const editor: RecordEditor<IdentityUserDto> = useRecordEditor<IdentityUserDto>({
  identifier,
  providers: [
    { provide: ExtensionsService, useValue: extensions },
    {
      provide: USERS_PAGE,
      useValue: {
        add: () => editor.show(),
        edit: (record: IdentityUserDto) => editor.show(record),
        remove: (record: IdentityUserDto) => editor.remove(record),
        managePermissions: () => {},
      },
    },
  ],
  reload: () => list.get(),
  create: async body => {
    records.value = [
      ...records.value,
      user(String(records.value.length + 1), String(body.userName), String(body.email), true),
    ];
  },
  update: async (id, body) => {
    records.value = records.value.map(record =>
      record.id === id
        ? { ...record, userName: String(body.userName), email: String(body.email) }
        : record,
    );
  },
  delete: async id => {
    records.value = records.value.filter(record => record.id !== id);
  },
  idOf: record => record.id,
  nameOf: record => record.userName ?? '',
  deletionMessage: 'Delete {0}?',
});
</script>
