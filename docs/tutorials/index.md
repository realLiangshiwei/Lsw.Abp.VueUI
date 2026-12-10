# Build a BookStore application

You will build the Vue frontend of `Acme.BookStore`, an application for managing books. The course uses one fixed stack: the open-source ABP layered application template, MongoDB, Vue 3 and Basic Theme. You only need basic Vue Composition API and TypeScript knowledge.

ABP's [BookStore sample](https://abp.io/docs/latest/tutorials/book-store) supplies the book entities, application services, permissions and seed data. You will build the frontend yourself, replacing the sample page before adding each capability.

<DocsImage src="/images/tutorials/book-store/localization.png" alt="The completed BookStore page" :width="1440" :height="1000" />

## What you will build

| Chapter                                                             | Result                                                  |
| ------------------------------------------------------------------- | ------------------------------------------------------- |
| [1. Create and run the solution](./book-store/setup)                | Sign in and open your own empty Books page              |
| [2. Understand and generate the API client](./book-store/api)       | Typed services and DTOs generated from your backend     |
| [3. Build the book list](./book-store/book-list)                    | Real book data with paging and server-side sorting      |
| [4. Create and edit books](./book-store/book-editor)                | A reusable modal form that saves to MongoDB             |
| [5. Delete books and apply permissions](./book-store/permissions)   | Confirmed deletion and role-dependent commands          |
| [6. Localize and finish the application](./book-store/localization) | A polished bilingual page with culture-aware formatting |

Follow these chapters in order in the same solution. Each chapter identifies the files to create or replace and includes its complete working source.

## How this course uses the framework docs

The steps explain only the framework behavior needed for the current feature. Links lead to subject articles when you want the full model and supported options: [API proxies](/guide/backend), [lists](/utilities/lists), [forms](/utilities/forms), [permissions](/concepts/permissions) and [localization](/concepts/localization).

[Continue: create and run the solution →](./book-store/setup)
