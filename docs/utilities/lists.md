# Paged lists and preferences

Connect server filtering, sorting and paging through useListService, then render the returned records with DataTable.

## Run the catalogue page

Install [the teaching backend](/development/example-backend). Copy this as src/pages/CataloguePage.vue, register an authenticated `/catalogue` route and add BookStore::Books. The sample combines filters, selection and create/edit/delete.

<<< ../examples/ListExample.vue

## Query and refresh

hookToQuery starts the initial read and receives query/signal. Forward signal to the service. Query contains filter, sorting, skipCount and maxResultCount; page starts 0 and size defaults 10. Filter changes reset the page and use a 300 ms debounce by default.

Get resets to page zero; getWithoutPageReset reloads the current page. The latest result is published, and a failed query retains prior rows with error/requestStatus. The example presents Retry.

## Combine filters and sorting

Additional filters stay in page refs and are merged by the fetcher. Their watcher calls get. Sorting/size reset is a page policy; the example registers that watcher before hookToQuery. A key with empty sortOrder sends the field name alone, whose meaning is defined by the endpoint.

After create the sample returns to page zero; update keeps the page. Delete selects a valid remaining page. Selection uses stable ids and clears when filters change.

## Save display preferences

PersistKey saves size and sorting per user. ExtensibleTable can use the same key for hidden columns. Keep the key stable across visits; filter/page/selection remain page state.

See [DataTable](/components/data-table), [Pagination](/components/pagination) and [extensible columns](/customization/table-columns) for rendering options.
