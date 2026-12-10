<template>
  <AbpPage title="Local catalogue">
    <template #toolbar><AbpPageToolbar :data="items" /></template>
    <AbpExtensibleTable :data="items" :list="list" record-key="id" searchable />
    <AbpRecordModal :editor="editor" label="Catalogue item" create-title="New catalogue item" />
    <AbpToastHost />
    <AbpConfirmHost />
  </AbpPage>
</template>

<script setup lang="ts">
import { onScopeDispose, ref } from 'vue';
import { createInjector, useListService } from '@lsw-abpvue/core';
import {
  AbpExtensibleTable,
  AbpPage,
  AbpPageToolbar,
  AbpRecordModal,
  EntityAction,
  EntityProp,
  ExtensionsService,
  FormProp,
  PropType,
  ToolbarAction,
  useRecordEditor,
  type RecordEditor,
} from '@lsw-abpvue/components';
import { AbpConfirmHost, AbpToastHost, Validators } from '@lsw-abpvue/theme-shared';

interface Item {
  id: string;
  name: string;
}
const identifier = 'Documentation.LocalCatalogue';
const registry = createInjector([]);
onScopeDispose(() => registry.destroy());
const extensions = registry.get(ExtensionsService);
extensions.entityProps.get<Item>(identifier).addContributor(props =>
  props.addTail(
    EntityProp.create<Item>({
      name: 'name',
      type: PropType.String,
      displayName: 'Name',
      sortable: true,
    }),
  ),
);
for (const fields of [extensions.createFormProps, extensions.editFormProps]) {
  fields.get<Item>(identifier).addContributor(props =>
    props.addTail(
      FormProp.create<Item>({
        name: 'name',
        type: PropType.String,
        displayName: 'Name',
        validators: () => [Validators.required(), Validators.maxLength(64)],
      }),
    ),
  );
}
extensions.toolbarActions.get<readonly Item[]>(identifier).addContributor(actions =>
  actions.addTail(
    ToolbarAction.create<readonly Item[]>({
      text: 'New item',
      action: () => editor.show(),
    }),
  ),
);
extensions.entityActions
  .get<Item>(identifier)
  .addContributor(actions =>
    actions.addManyTail([
      EntityAction.create<Item>({ text: 'Edit', action: data => editor.show(data.record) }),
      EntityAction.create<Item>({ text: 'Delete', action: data => editor.remove(data.record) }),
    ]),
  );

const records = ref<Item[]>([
  { id: '1', name: 'A first item' },
  { id: '2', name: 'Another item' },
]);
let nextId = 3;
const list = useListService({ maxResultCount: 5 });
const { items } = list.hookToQuery(async query => {
  const matches = records.value.filter(record =>
    record.name.toLowerCase().includes((query.filter ?? '').toLowerCase()),
  );
  const direction = query.sorting?.endsWith('desc') ? -1 : 1;
  if (query.sorting) matches.sort((left, right) => direction * left.name.localeCompare(right.name));
  const skip = query.skipCount ?? 0;
  const count = query.maxResultCount ?? 5;
  return {
    items: matches.slice(skip, skip + count),
    totalCount: matches.length,
  };
});
const editor: RecordEditor<Item> = useRecordEditor<Item>({
  identifier,
  providers: [{ provide: ExtensionsService, useValue: extensions }],
  reload: () => list.get(),
  create: async body => {
    records.value = [...records.value, { id: String(nextId++), name: String(body.name) }];
  },
  update: async (id, body) => {
    records.value = records.value.map(record =>
      record.id === id ? { ...record, name: String(body.name) } : record,
    );
  },
  delete: async id => {
    records.value = records.value.filter(record => record.id !== id);
  },
  idOf: record => record.id,
  nameOf: record => record.name,
  deletionMessage: { key: 'Documentation::DeleteItem', defaultValue: 'Delete {0}?' },
});
</script>
