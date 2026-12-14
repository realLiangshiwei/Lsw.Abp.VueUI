# 4. Create and edit books

Add **New book** to the [list](./book-list) and **Edit** to each row. Both buttons will open the same form. You’ll use it to save a new book, change its price and check that the change persists.

## Add the editor component

Create `BookEditor.vue` in `vue/src/components`. Create the directory if needed. Copy the complete file below.

::: details Complete source for BookEditor.vue
<<< ../../examples/book-store/components/BookEditor.vue
:::

Start with the `open` method near the end of the file. It uses `AuthorService` to load author choices. For a new book, it resets the form to empty values. When you pass a record, it loads `books.get(record.id)` in parallel with the author list and fills in the saved values.

## Understand the five fields

The editor sends a `CreateUpdateBookDto` when you create or update a book. Compare the controls in `useAbpForm` with the request body.

| Field | Control | Value sent to the API |
| --- | --- | --- |
| `name` | `AbpInput` | Required title, up to 128 characters |
| `authorId` | `AbpSelect` | Selected author’s ID |
| `type` | `AbpSelect` | Numeric `BookType` value |
| `publishDate` | `AbpDatePicker` | Date in `YYYY-MM-DD` format |
| `price` | Numeric `AbpInput` | Price as a number |

The author dropdown shows names and loads all the sample authors in one request. For a larger directory, use a paged author lookup.

The form rejects negative prices. The backend’s `[Required]` attribute alone doesn’t enforce a minimum. If prices must be nonnegative, validate them on the server too.

## Connect the page to the editor

Replace `vue/src/pages/BooksPage.vue` with the file below. Keep using the development administrator for this chapter. The backend already enforces its policies. You’ll enable the editor’s `enforcePermissions` option in the next chapter.

::: details Complete source for BooksPage.vue
<<< ../../examples/book-store/pages/BooksPageEditor.vue
:::

Find this line just below the table and pager.

```vue
<BookEditor ref="editor" @saved="list.get()" />
```

Vue’s `useTemplateRef('editor')` gives the page access to the exposed `open` method. **New book** calls `open()`. **Edit** calls `open(row)`.

When you choose **Save**, `form.validate()` checks the fields. The editor calls `create(input)` for a new book or `update(id, input)` for an existing one. On success, it closes the modal, shows a notification and emits `saved`. The handler above reloads the **first page**.

## Create your first book

1. Open **New book**. Enter `Learning Vue with ABP`, choose an author, a type and a publication date, and set the price to `29.90`.
2. Choose **Save**. You should see a success message. The new book appears in sort order. If it’s on another page, increase the page size or page through the list.
3. Choose **Edit** on that row. Check that the author and date are already selected. Change the price to `24.90` and save again.
4. Refresh the browser and find the book again. The updated price should still be there.

<DocsImage src="/images/tutorials/book-store/book-editor.png" alt="The book editor with fields for name, author, type, publication date and price" :width="1440" :height="1000" />

Open **Edit** again, clear the title and choose **Save**. You should see a field error without a request in the **Network** panel. Choose **Cancel** and confirm that you want to discard the changes.

::: details How the editor handles validation and unsaved changes
Each input writes to a control such as `form.controls.name.value`. `AbpFormField` links the input to its error message. If the server rejects a save, the modal stays open and `useServerValidation(form)` attaches field errors to the controls. See [forms](/utilities/forms).

`form.reset(...)` records the initial values. When you choose **Cancel**, the modal’s `close()` checks `form.dirty` before discarding changes. See [modal behavior](/utilities/modals).
:::

Keep the book you just added. Next, [add deletion and permissions](./permissions) and see how the page looks to a reader.
