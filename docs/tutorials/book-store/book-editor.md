# 4. Create and edit books

The list can read books. Now add a modal form that creates a book and reopens an existing book for editing. The same editor component handles both operations.

## Add the editor component

Create `vue/src/components/BookEditor.vue` with this complete source:

<<< ../../examples/book-store/components/BookEditor.vue

The editor owns its modal, selected record, form values and save request. The page opens it through the exposed `open()` method and refreshes the list when the editor emits `saved`.

`enforcePermissions` is left off in this chapter while using the seeded administrator. In the next chapter we will turn it on and apply each policy to the page commands. The backend already checks permissions for every request.

## Understand the five fields

The backend's `CreateUpdateBookDto` requires `name`, `authorId`, `type`, `publishDate` and `price`. The editor resets those exact fields for a new record or maps the result of `books.get(id)` when editing. It does not send the table row back unchanged.

| Field        | Control            | Value sent to the API                          |
| ------------ | ------------------ | ---------------------------------------------- |
| Name         | `AbpInput`         | Text, required, up to 128 characters           |
| Author       | `AbpSelect`        | The selected author's GUID                     |
| Type         | `AbpSelect`        | A numeric generated `BookType` value           |
| Publish date | `AbpDatePicker`    | A `YYYY-MM-DD` date string                     |
| Price        | Numeric `AbpInput` | A number, with nonnegative feedback in this UI |

This backend already contains authors and a book-to-author relation. `open()` loads the seeded authors from `AuthorService` and, for editing, loads the full book in parallel. The author selector shows `name` but sends `id`. This small teaching dataset fits in the requested lookup page; a production author catalogue needs a paged lookup rather than an unbounded selector.

The client price rule is an interface choice. The generated backend's `[Required]` price property does not enforce a nonnegative value; add the corresponding server rule before treating it as a domain invariant.

`form.controls.name.value` is a writable control value, while `form.reset(...)` also establishes a clean baseline for dirty tracking. `form.validate()` reveals errors and prevents an invalid request. Fields receive the generated id and accessible error description from `AbpFormField`. See [forms](/utilities/forms) for the full control model.

## Connect the page to the editor

Replace `vue/src/pages/BooksPage.vue` with:

<<< ../../examples/book-store/pages/BooksPageEditor.vue

The toolbar calls `editor.open()` without a record for creation. A row's **Edit** button passes the book, so the editor loads its details and resets the form before opening. `useTemplateRef` supplies the typed component instance in Vue 3.5.

On Save, the editor builds a `CreateUpdateBookDto` after narrowing the nullable date, type and price controls. A selected book with an id uses `update(id, input)`; a new book uses `create(input)`. Only success closes the modal, shows a toast and emits `saved`; the parent then calls `list.get()` to show fresh data.

On failure the draft stays open. `useServerValidation(form)` attaches backend member errors to their controls. The application's existing HTTP error handler reports request failures, so the editor does not show a second generic error.

Cancel uses the modal slot's `close()` function. Together with `:dirty="form.dirty"`, that asks for confirmation before discarding edits. A successful save closes directly because there is no unsaved work left. [Modal behavior](/utilities/modals) explains this distinction in detail.

## Create your first book

Click **New book**, enter `Learning Vue with ABP`, choose a seeded author, select a type and date, and enter `29.90` as the price. Save: the modal closes and the table reloads. Open the new record with **Edit**, change its price and save again. Refresh the browser; the new values remain because they were saved by the backend.

<DocsImage src="/images/tutorials/book-store/book-editor.png" alt="Creating a book with the reusable editor" :width="1440" :height="1000" />

You can also leave the name empty to see field feedback, or change a value and choose Cancel to see the discard dialog. These behaviors are part of the same form, rather than separate demonstration screens.

[← Book list](./book-list) · [Next: deletion and permissions →](./permissions)
