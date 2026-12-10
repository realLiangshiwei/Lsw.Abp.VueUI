# 6. Localize and finish the application

The complete CRUD workflow is working. Finish the page by adding your own English and Chinese text and formatting prices and publication dates for the current language.

## Add application texts on the backend

The generated backend already defines `BookStore` texts for names, actions and `Enum:BookType` labels. The page has used these keys from the start, so existing controls can follow a language change.

Open `aspnet-core/src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json`. Add these two entries **inside its existing `Texts` object**, keeping the other texts:

<<< ../../examples/book-store/localization/en.json

The generated `zh-Hans.json` does not yet translate the Books sample. Merge these entries into its existing `texts` object to translate the book labels as well as the new text:

<<< ../../examples/book-store/localization/zh-Hans.json

These are text fragments to merge, not replacement localization documents. Keep each file's existing `culture` and `texts`/`Texts` structure. Restart the API host after editing the embedded resources. You do not need to regenerate TypeScript proxies for a text change.

## Complete the workspace

Create `vue/src/components/BookWorkspaceFinal.vue`:

<<< ../../examples/book-store/components/BookWorkspaceFinal.vue

Then replace `vue/src/pages/BooksPage.vue` with:

<<< ../../examples/book-store/pages/BooksPageFinal.vue

Keep `BookEditor.vue` and the generated proxy. `BookWorkspaceFinal.vue` replaces the previous workspace, so you can now remove `src/components/BookWorkspace.vue` after confirming nothing else imports it.

The new introduction uses `t('BookStore::BookListIntroduction')`. The footer passes the actual backend total to `t('BookStore::BookCount', list.totalCount.value)`, replacing `{0}` with the number. The resource prefix selects application text; shared Save/Cancel commands continue to use `AbpUi`.

## Format values without changing the data

The cell slots translate book types and format prices and dates during Vue rendering, so switching language updates existing rows. The price formatter uses `Intl.NumberFormat` and is computed from `currentLang`. `USD` is this tutorial's display currency; formatting does not convert the saved amount to a different currency.

Publication dates are calendar dates in this application. The editor sends `YYYY-MM-DD`; the table reads that date portion and formats it using UTC solely to preserve the selected day. It does not treat midnight as an event to convert into the visitor's time zone. [Date handling](/utilities/dates) explains the distinction for event timestamps.

The column definitions are computed so translated headers update with the language. They still sort by the original `name`, `publishDate` and `price` properties, not by formatted strings. The [localization subject](/concepts/localization) covers resource inheritance, language loading and the supported client-side additions.

## See the completed application

Restart the backend, refresh Vue and choose **Chinese (Simplified)** from the language menu. The page heading, field labels, book types, introduction and count should be Chinese; switch back to English and they change without reloading the application page. Open the editor in either language and save a book.

<DocsImage src="/images/tutorials/book-store/localization.png" alt="The finished BookStore application in Chinese" :width="1440" :height="1000" />

From `Acme.BookStore/vue`, run:

```bash
pnpm typecheck
pnpm build
```

You now have an application-owned Vue page using a real ABP backend, generated DTOs/services, server-side paging, a reusable editor, permission-aware actions and backend localization. The course's source files correspond to the steps above; the final page uses `BookWorkspaceFinal.vue`, `BookEditor.vue` and the generated `src/proxy`.

To build another business screen, start with its application service and generated proxy, then apply the same page/list/editor structure. The [business page guide](/guide/crud-page) explains the page generator when you want a quicker starting point; [framework topics](/framework/) explain the underlying mechanisms beyond this course.

[← Deletion and permissions](./permissions) · [Course overview](../)
