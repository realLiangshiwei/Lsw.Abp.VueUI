<template>
  <AbpPage title="Books">
    <template #toolbar><AbpPageToolbar :data="items" /></template>
    <AbpExtensibleTable :data="items" :list="list" record-key="id" searchable />
    <AbpRecordModal
      :editor="editor"
      :label="{ key: 'Catalog::Books', defaultValue: 'Books' }"
      :create-title="{ key: 'Catalog::NewBook', defaultValue: 'New book' }"
    />
  </AbpPage>
</template>

<script setup lang="ts">
import {
  AbpExtensibleTable,
  AbpPage,
  AbpPageToolbar,
  AbpRecordModal,
  useRecordEditor,
  type RecordEditor,
} from '@lsw-abpvue/components';
import {
  ConfigStateService,
  inject,
  PermissionService,
  RestService,
  useListService,
  type PagedResultDto,
} from '@lsw-abpvue/core';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { CATALOG_PAGE, catalogKey, type CatalogBook as Book } from './catalog-extensions';

const rest = inject(RestService);
const config = inject(ConfigStateService);
const permission = inject(PermissionService);
const allowed = computed(
  () => config.snapshot().currentUser.isAuthenticated && permission.isGranted('AbpIdentity.Users'),
);
const context = computed(() =>
  JSON.stringify([
    config.snapshot().currentUser.id,
    config.snapshot().currentTenant.id,
    allowed.value,
  ]),
);
let request = new AbortController();
const loadingDetail = ref(false);
const list = useListService({ persistKey: catalogKey });
const { items, totalCount, error } = list.hookToQuery(async (query, signal) => {
  if (!allowed.value) return { items: [], totalCount: 0 };
  const own = request;
  const result = await rest.request<never, PagedResultDto<Book>>(
    { method: 'GET', url: '/api/app/documentation-catalog', params: { ...query } },
    { signal: AbortSignal.any([signal, own.signal]) },
  );
  return own.signal.aborted ? { items: [], totalCount: 0 } : result;
});
function writeSignal(): AbortSignal {
  if (!allowed.value) throw new Error('Catalogue access is no longer available.');
  return request.signal;
}
const editor: RecordEditor<Book> = useRecordEditor<Book>({
  identifier: catalogKey,
  providers: [
    {
      provide: CATALOG_PAGE,
      useValue: {
        add: () => {
          if (allowed.value) editor.show();
        },
        edit: editBook,
        remove: (record: Book) => {
          if (allowed.value) return editor.remove(record);
          return Promise.resolve();
        },
      },
    },
  ],
  reload: () => list.getWithoutPageReset(),
  create: body =>
    rest.request(
      { method: 'POST', url: '/api/app/documentation-catalog', body },
      { signal: writeSignal() },
    ),
  update: (id, body) =>
    rest.request(
      {
        method: 'PUT',
        url: `/api/app/documentation-catalog/${id}`,
        body: { ...editor.editing.value, ...body },
      },
      { signal: writeSignal() },
    ),
  delete: id =>
    rest.request(
      { method: 'DELETE', url: `/api/app/documentation-catalog/${id}` },
      { signal: writeSignal() },
    ),
  idOf: record => record.id,
  stampOf: record => record.concurrencyStamp,
  nameOf: record => record.name,
  deletionMessage: { key: 'Catalog::DeleteBook', defaultValue: 'Delete {0}?' },
});
function retire(): void {
  request.abort();
  request = new AbortController();
  editor.invalidate?.();
  editor.editing.value = undefined;
  editor.form.value = undefined;
  loadingDetail.value = false;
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
  request.abort();
});

async function editBook(record: Book): Promise<void> {
  if (!allowed.value || loadingDetail.value || editor.busy.value) return;
  const own = request;
  loadingDetail.value = true;
  try {
    const detail = await rest.request<never, Book>(
      { method: 'GET', url: `/api/app/documentation-catalog/${record.id}` },
      { signal: own.signal },
    );
    if (!own.signal.aborted) editor.show(detail);
  } catch {
    /* Request handlers report failure; keep the incomplete editor closed. */
  } finally {
    if (own === request) loadingDetail.value = false;
  }
}
</script>
