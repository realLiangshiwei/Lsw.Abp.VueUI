---
next:
  text: Framework overview
  link: /framework/
---

# 6. Localize the application

Add two English messages to the [Books page](./permissions), one introducing the list and one showing the total number of books. Format dates and prices using the current locale. Once the English page works, you can try switching to Simplified Chinese.

## Add English messages

The `BookStore` resource already contains English labels for the book fields, actions and types. Open the `Acme.BookStore.Domain.Shared` project under `aspnet-core/src` and find `Localization/BookStore/en.json`.

Add these two entries to the existing `Texts` object. Copy only the properties inside the braces and keep the existing culture and other translations.

<<< ../../examples/book-store/localization/en.json

Restart the API host to load the embedded resources. Changes to translations alone don’t require a proxy refresh.

## Complete the workspace

Update `vue/src/components/BookWorkspace.vue` from the [previous chapter](./permissions) with the code below. Keep `BooksPage.vue` and `BookEditor.vue` as they are.

::: details Complete source for BookWorkspace.vue
<<< ../../examples/book-store/components/BookWorkspaceFinal.vue
:::

Find the two new calls to `t` in the template.

- Above the table, `t('BookStore::BookListIntroduction')` displays the introduction.
- Beside the pager, `t('BookStore::BookCount', list.totalCount.value)` replaces `{0}` with the total from the API. The count covers the whole catalogue even when the table shows one row.

The editor still uses the shared `AbpUi` resource for **Save** and **Cancel**. See [localization](/concepts/localization) for how the client resolves resource keys.

## Format values without changing the data

The column headers and the `#cell-type` slot use `t` to translate labels. The date and price slots use `currentLang` from `useLocalization()` to format the values.

- `#cell-price` uses `Intl.NumberFormat`. The currency stays USD regardless of the locale.
- `#cell-publishDate` reads the `YYYY-MM-DD` part of the date and formats it in UTC so readers in different time zones see the same day. See [date handling](/utilities/dates) for how event timestamps differ.

Sorting still sends the field names `name`, `publishDate` and `price` to the backend.

## Verify the English interface

1. Sign in as the administrator, open `/books` and select **English** in the language menu. The text above the table should read **Manage the books in your catalogue.**
2. Set the page size to 1. If the API returns a `totalCount` of 2, the footer should read **2 books in the catalogue** even though the table shows a single book.
3. Check the **Publish date** and **Price** columns. For example, the screenshot shows **Jun 8, 1949** and **$19.84** for *1984*.

<DocsImage src="/images/tutorials/book-store/localization-en.png" alt="The English Books page with the introduction, publication date, USD price and catalogue total" :width="1440" :height="1000" />

::: details Optional exercise — Add Simplified Chinese translations

Open `zh-Hans.json` in the same folder and merge the following entries into the existing `texts` object. These entries translate the two new messages as well as book fields, permissions and types.

<<< ../../examples/book-store/localization/zh-Hans.json

Restart the API host, reload the page and choose **Chinese (Simplified)**. Check that the heading and book types are translated. The date and price formats should change while the calendar day and amount stay the same. Switch back to **English** when you finish.

<DocsImage src="/images/tutorials/book-store/localization.png" alt="The same book in Simplified Chinese with its publication date formatted for the selected language" :width="1440" :height="1000" />

:::

## Build the application

Finally, run both checks from `Acme.BookStore/vue`.

```bash
pnpm typecheck
pnpm build
```

When both commands succeed, you’ve completed the [BookStore tutorial](../). To build a second business page, start with its application service and generate its proxy. The [business page guide](/guide/crud-page) shows how to generate a starting page, and the [framework topics](/framework/) explain how the pieces fit together.
