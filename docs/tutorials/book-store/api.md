# 2. Understand the API client

The empty page is in place. Before displaying books, generate the TypeScript service that will call your running ABP backend.

## Follow a book through the backend

In `aspnet-core/src`, open these files:

| File                                                                       | Responsibility                                                                               |
| -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Acme.BookStore.Application.Contracts/Books/BookDto.cs`                    | The book returned to the browser, including `authorId` and `authorName`                      |
| `Acme.BookStore.Application.Contracts/Books/CreateUpdateBookDto.cs`        | The five fields accepted when creating or editing a book                                     |
| `Acme.BookStore.Application.Contracts/Books/IBookAppService.cs`            | The application service contract, including CRUD operations inherited from `ICrudAppService` |
| `Acme.BookStore.Application/Books/BookAppService.cs`                       | Loading books and author names, paging, sorting and write operations                         |
| `Acme.BookStore.Application.Contracts/Permissions/BookStorePermissions.cs` | Book and author permission names                                                             |

ABP exposes application services as conventional HTTP controllers. For this sample, the list operation is `GET /api/app/book`, and reading one book is `GET /api/app/book/{id}`. POST creates, PUT updates and DELETE removes a book at the corresponding endpoint. You do not write another controller or a fetch wrapper in Vue.

The list response contains `items` and `totalCount`. It accepts `skipCount`, `maxResultCount` and `sorting`; this particular API has no text filter. Each book has an `authorId`, while `authorName` is provided for display. The existing Authors API will supply the choices in our editor.

## Generate the application proxy

Keep the API host running. In `Acme.BookStore/vue`, run:

```bash
pnpm abpv proxy add --module app --root-namespace Acme.BookStore --insecure
```

The command reads `/api/abp/api-definition` and writes the application clients into `src/proxy`. `--root-namespace Acme.BookStore` removes that namespace prefix from directories, so our imports stay short. `--insecure` accepts the local development HTTPS certificate for this CLI call.

Among the generated files you will find:

```text
src/proxy/
├── authors/
│   ├── author.service.ts
│   └── models.ts
├── books/
│   ├── book.service.ts
│   ├── book-type.enum.ts
│   ├── models.ts
│   └── index.ts
└── ...
```

Open `books/book.service.ts`: `BookService` is a dependency-injection token with `getList`, `get`, `create`, `update` and `delete` methods. Their requests go through Core's `RestService`, which uses the application's API address, authentication and HTTP error handling. The generated DTOs describe the actual backend contract; do not maintain a second handwritten interface.

## Read the first page

The next chapter will use this call inside a Vue setup function:

```ts
import { inject } from '@lsw-abpvue/core';
import { BookService } from '../proxy/books';

const books = inject(BookService);
const firstPage = await books.getList({
  skipCount: 0,
  maxResultCount: 2,
  sorting: 'name asc',
});
```

`inject` here comes from Core, so it resolves an ABP service. `firstPage.items` contains up to two books; `firstPage.totalCount` counts all matching books, not just those two. The UI will pass query values from its paging and sorting state instead of hard-coding them.

Keep generated files as generated files. When your backend contract changes, run `pnpm abpv proxy refresh --insecure` and update the page against the new types. The [proxy article](/guide/backend) explains generation settings and metadata in detail.

[← Create and run](./setup) · [Next: build the book list →](./book-list)
