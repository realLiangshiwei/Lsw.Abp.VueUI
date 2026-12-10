<template>
  <AbpPage title="BookStore::Menu:Books">
    <div class="card">
      <AbpDataTable
        v-model:sort-key="list.sortKey.value"
        v-model:sort-order="list.sortOrder.value"
        :columns="columns"
        :data="items"
        :loading="list.requestStatus.value === 'loading'"
        :caption="t('BookStore::Menu:Books')"
        record-key="id"
      />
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
  </AbpPage>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';
import { inject, useListService, useLocalization } from '@lsw-abpvue/core';
import { AbpDataTable, AbpPage, type AbpTableColumn } from '@lsw-abpvue/components';
import { AbpPagination } from '@lsw-abpvue/theme-shared';
import { BookService, type BookDto } from '../proxy/books';

const books = inject(BookService);
const { t } = useLocalization();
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
</script>
