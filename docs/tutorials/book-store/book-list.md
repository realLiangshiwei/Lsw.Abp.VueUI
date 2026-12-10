# 3. Build the book list

In this chapter the empty card becomes a table backed by the real Books API. The page will show book names, authors, types, publication dates and prices, with server-side sorting and paging.

## Replace the page

Replace `vue/src/pages/BooksPage.vue` with the following complete file:

<<< ../../examples/book-store/pages/BooksPageList.vue

All components and services are explicitly imported. The generated application supports auto-imports too; explicit imports make each dependency visible while learning.

## Connect query state to the API

These lines connect the list state to the generated proxy:

```ts
const list = useListService({ maxResultCount: 1, sortKey: 'name', sortOrder: 'asc' });
watch([list.sortKey, list.sortOrder, list.maxResultCount], () => {
  list.page.value = 0;
});
const { items } = list.hookToQuery((query, signal) =>
  books.getList(query, { signal: AbortSignal.any([signal, lifetime.signal]) }),
);
```

`hookToQuery` starts the first request. When page, size or sort changes, it requests the new result and keeps the latest response. The watcher returns to the first page when sorting or page size changes. The lifetime controller cancels a request when you leave the page.

We deliberately start with one record per page, so you can see paging without creating dozens of books. `page` starts at zero; the query converts it into `skipCount = page × maxResultCount`. The returned total updates the pagination control. The table does not load or sort the entire database in the browser.

For the full query lifecycle, read [lists and paging](/utilities/lists).

## Describe the columns

An `AbpTableColumn<BookDto>` describes one column. Its `id` reads the corresponding DTO field unless `value` supplies a display value. The same id becomes the sort key when `sortable` is enabled.

The `name`, `publishDate` and `price` fields are sortable backend properties. `authorName` is filled after the backend retrieves a page, so it is a display column, not a sort key in this sample. Book types are numeric values; `BookStore::Enum:BookType.7` resolves the backend's label for science fiction.

`record-key="id"` gives Vue a stable row identity. The table's `data` prop receives only the current page of `items`. The separate pagination control receives `totalCount` so it knows how many pages exist.

## Run the result

Open `/books`. You should see the seeded books with author names. Click **Name** to reverse the order; choose a different page size in the footer. In the browser's Network panel, `GET /api/app/book` now carries the changed `sorting`, `skipCount` and `maxResultCount` values.

<DocsImage src="/images/tutorials/book-store/book-list.png" alt="The book list with paging and sorting" :width="1440" :height="1000" />

At this point there are no write commands. The next chapter will add a modal form and make the page save real changes.

[← API client](./api) · [Next: create and edit books →](./book-editor)
