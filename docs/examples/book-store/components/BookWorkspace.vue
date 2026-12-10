<template>
  <AbpPage title="BookStore::Menu:Books">
    <template #toolbar>
      <AbpButton v-if="canCreate" :disabled="busy" @click="editor?.open()">{{
        t('BookStore::NewBook')
      }}</AbpButton>
    </template>
    <div class="card">
      <AbpDataTable
        v-model:sort-key="list.sortKey.value"
        v-model:sort-order="list.sortOrder.value"
        :columns="columns"
        :data="items"
        :loading="list.requestStatus.value === 'loading'"
        :caption="t('BookStore::Menu:Books')"
        record-key="id"
      >
        <template #cell-actions="{ row }">
          <AbpGridActions :record="row" :actions="actions" :disabled="busy" />
        </template>
      </AbpDataTable>
      <div class="card-footer d-flex justify-content-end">
        <AbpPagination
          v-model:page="list.page.value"
          v-model:page-size="list.maxResultCount.value"
          :total="list.totalCount.value"
          :disabled="list.requestStatus.value === 'loading'"
          :page-sizes="[1, 2, 5, 10]"
          show-size-selector
        />
      </div>
    </div>
    <BookEditor ref="editor" enforce-permissions @saved="list.get()" />
  </AbpPage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useTemplateRef, watch } from 'vue';
import { inject, useListService, useLocalization, usePermission } from '@lsw-abpvue/core';
import {
  AbpDataTable,
  AbpGridActions,
  AbpPage,
  type AbpTableColumn,
  type RowAction,
} from '@lsw-abpvue/components';
import {
  AbpButton,
  AbpPagination,
  ConfirmationStatus,
  useConfirmation,
  useToaster,
} from '@lsw-abpvue/theme-shared';
import { BookService, type BookDto } from '../proxy/books';

import BookEditor from '../components/BookEditor.vue';

const editor = useTemplateRef('editor');
const books = inject(BookService);
const { t } = useLocalization();
const permission = usePermission();
const confirmation = useConfirmation();
const toaster = useToaster();
const busy = ref(false);
const canCreate = computed(
  () => permission.isGranted('BookStore.Books.Create') && permission.isGranted('BookStore.Authors'),
);
const actions = computed<RowAction<BookDto>[]>(() => [
  ...(permission.isGranted('BookStore.Books.Edit') && permission.isGranted('BookStore.Authors')
    ? [{ text: 'AbpUi::Edit', action: (book: BookDto) => editor.value?.open(book) }]
    : []),
  ...(permission.isGranted('BookStore.Books.Delete')
    ? [{ text: 'AbpUi::Delete', action: deleteBook }]
    : []),
]);
const lifetime = new AbortController();
onBeforeUnmount(() => lifetime.abort());

const list = useListService({ maxResultCount: 1, sortKey: 'name', sortOrder: 'asc' });
watch([list.sortKey, list.sortOrder, list.maxResultCount], () => {
  list.page.value = 0;
});
const { items } = list.hookToQuery((query, signal) =>
  books.getList(query, { signal: AbortSignal.any([signal, lifetime.signal]) }),
);

const columns = computed<AbpTableColumn<BookDto>[]>(() => [
  ...(actions.value.length ? [{ id: 'actions', header: t('AbpUi::Actions') }] : []),
  { id: 'name', header: t('BookStore::Name'), sortable: true },
  { id: 'authorName', header: t('BookStore::Author') },
  {
    id: 'type',
    header: t('BookStore::Type'),
    value: book => t(`BookStore::Enum:BookType.${book.type}`),
  },
  {
    id: 'publishDate',
    header: t('BookStore::PublishDate'),
    value: book => book.publishDate.slice(0, 10),
    sortable: true,
  },
  { id: 'price', header: t('BookStore::Price'), sortable: true },
]);
async function deleteBook(book: BookDto): Promise<void> {
  if (busy.value || !book.id || !permission.isGranted('BookStore.Books.Delete')) return;
  const answer = await confirmation.warn(
    'BookStore::BookDeletionConfirmationMessage',
    'AbpUi::AreYouSure',
    {
      messageLocalizationParams: [book.name ?? ''],
    },
  );
  if (
    answer !== ConfirmationStatus.confirm ||
    lifetime.signal.aborted ||
    !permission.isGranted('BookStore.Books.Delete')
  )
    return;
  busy.value = true;
  try {
    await books.delete(book.id, { signal: lifetime.signal });
    if (lifetime.signal.aborted) return;
    toaster.success('AbpUi::DeletedSuccessfully');
    list.get();
  } catch {
    // The application's HTTP error handler reports the failed request.
  } finally {
    busy.value = false;
  }
}
</script>
