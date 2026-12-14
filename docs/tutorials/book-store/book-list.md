# 3. Display the book list

The [first request](./api) always returned the first book. Now let readers turn the page, change the page size and sort by name, publication date or price. The backend will do the sorting and paging.

## Replace the page

Replace `vue/src/pages/BooksPage.vue` with the complete file below. It keeps `BookService` and replaces the one-off `onMounted` call with `useListService`.

::: details Complete source for BooksPage.vue
<<< ../../examples/book-store/pages/BooksPageList.vue
:::

Refresh `/books`. You should see the first book again, this time with its author, type, publication date and price. Starting with one book per page makes it easy to test paging with just the seed data.

<DocsImage src="/images/tutorials/book-store/book-list.png" alt="A page of books with sortable columns, page numbers and a page size selector" :width="1440" :height="1000" />

## Connect query state to the API

Find the following lines in the file you just added. They control when the table loads data.

```ts
const list = useListService({ maxResultCount: 1, sortKey: 'name', sortOrder: 'asc' });
watch([list.sortKey, list.sortOrder, list.maxResultCount], () => {
  list.page.value = 0;
});
const { items } = list.hookToQuery((query, signal) =>
  books.getList(query, { signal: AbortSignal.any([signal, lifetime.signal]) }),
);
```

`hookToQuery` makes the first request automatically. When you change the page, page size or sort order, it passes a new query to `books.getList`. The watcher returns to page one when the sort or size changes.

The pager starts at 1, while `list.page` starts at 0. Multiply `list.page.value` by `list.maxResultCount.value` to get `skipCount`. On page 2 with one book per page, the request skips one record.

## Describe the columns

Look at `columns`. Each `AbpTableColumn<BookDto>` uses its `id` to read a field, unless a `value` function supplies the displayed value. For sortable columns the same ID becomes the sort key.

- **Name, Publish date and Price** correspond to the backend fields `name`, `publishDate` and `price`.
- **Author** displays `authorName`. The backend adds it after paging, so this column has no sort button.
- **Type** translates an enum value. For example, `BookStore::Enum:BookType.7` gives the label for science fiction.

`AbpDataTable` receives only the current page of `items` and uses `record-key="id"` to track each row. `AbpPagination` receives `totalCount` so it can calculate how many pages are available.

## Check the requests

Open the **Network** panel and inspect `GET /api/app/book` as you try these actions.

1. Go to page 2. With one book per page, `skipCount` should be `1`.
2. Click **Name** once. The table returns to page 1 and the query contains `sorting=name desc`.
3. Change the page size to 2. The request now has `maxResultCount=2` and the table shows up to two books.

::: details What happens if you change pages before a request finishes?
The list keeps only the latest result. `AbortSignal.any` lets a new query or a component unmount cancel the previous request. See [lists and paging](/utilities/lists) for the full request lifecycle.
:::

Next, [add a form](./book-editor) to save a book of your own.
