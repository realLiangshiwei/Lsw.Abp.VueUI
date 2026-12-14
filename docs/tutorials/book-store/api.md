# 2. Generate API proxies

Replace the placeholder on the [Books page](./setup) with the first book’s name and the total number of books. You’ll generate a TypeScript client from your running ABP application and use it to make one request.

## Generate the application proxy

Keep the API host and Vite running. Open another terminal in `Acme.BookStore/vue` and run the project’s CLI.

```bash
pnpm abpv proxy add --module app --root-namespace Acme.BookStore
```

The CLI reads `/api/abp/api-definition` and generates a proxy for the `app` module. The `--root-namespace` option removes the shared `Acme.BookStore` prefix from the generated directories. The API URLs stay the same.

::: tip Local HTTPS certificates
If Node rejects the development certificate, check the host address first. For your own local development host only, you can append `--insecure` to this command. This disables certificate verification for the CLI process. The browser still needs to trust the certificate.
:::

Look in `vue/src/proxy` for these files.

```text
authors/
├── author.service.ts
└── models.ts
books/
├── book.service.ts
├── book-type.enum.ts
├── models.ts
└── index.ts
```

Open `books/book.service.ts` and find `getList`. It calls Core’s `RestService`, so the request uses your application’s API address, authentication and HTTP error handling. The `books/index.ts` file lets the page import the service and types from `../proxy/books`.

## Read the first page

Replace `vue/src/pages/BooksPage.vue` with this temporary page. Use `inject` from Core to resolve `BookService` during setup, then call `getList` when Vue mounts the page.

```vue
<template>
  <AbpPage title="BookStore::Menu:Books">
    <div class="card">
      <div v-if="totalCount !== undefined" class="card-body">
        {{ firstName }} ({{ totalCount }})
      </div>
    </div>
  </AbpPage>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { inject } from '@lsw-abpvue/core';
import { AbpPage } from '@lsw-abpvue/components';
import { BookService } from '../proxy/books';

const books = inject(BookService);
const firstName = ref('');
const totalCount = ref<number>();

onMounted(async () => {
  const page = await books.getList({
    skipCount: 0,
    maxResultCount: 1,
    sorting: 'name asc',
  });
  firstName.value = page.items[0]?.name ?? '—';
  totalCount.value = page.totalCount;
});
</script>
```

Open the browser’s **Network** panel and refresh `/books`. Select the `GET /api/app/book` request and inspect the query parameters.

- `skipCount: 0` starts at the first record.
- `maxResultCount: 1` asks for at most one book.
- `sorting: 'name asc'` orders books by name before paging.

Check the response. The name on the card should match `items[0].name`. The number in parentheses is `totalCount`. With the seed data, `items` contains one book and `totalCount` is greater than one.

## Follow a book through the backend (optional) {#follow-a-book-through-the-backend}

ABP exposes application services as HTTP controllers by convention. To trace `getList` back to C#, open the following projects under `aspnet-core/src`. Both names begin with `Acme.BookStore.`.

### Application.Contracts

Start with the `Books` folder.

- `IBookAppService.cs` inherits the list, get, create, update and delete operations from `ICrudAppService`.
- `BookDto.cs` describes a returned book. The list can display `authorName`, while a form can use `authorId` to select that author.
- `CreateUpdateBookDto.cs` defines the five fields accepted on save. It takes the author’s ID. You’ll get the choices for that field from `AuthorService`.

In the same project, open `BookStorePermissions.cs` in the `Permissions` folder to find the policy names for books and authors.

### Application

Open `BookAppService.cs` in the `Books` folder. The service sorts and pages the books, then adds author names. It also handles writes. Compare the generated methods with the **Book** operations in Swagger.

- `getList(query)` and `create(input)` send GET and POST requests to `/api/app/book`.
- `get(id)`, `update(id, input)` and `delete(id)` send GET, PUT and DELETE requests to `/api/app/book/{id}`.

::: tip When the API changes
Start the updated backend and run `pnpm abpv proxy refresh` in the Vue project. Keep your own code outside `src/proxy` so it survives regeneration. See [API proxies](/guide/backend) for details.
:::

Next, [connect a table and pager](./book-list) so readers can browse the rest of the catalogue.
