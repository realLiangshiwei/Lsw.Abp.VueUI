# Page generation

`abpv generate` creates a Vue CRUD page from a backend entity. Its columns, form and request methods stay in one editable file. The [BookStore tutorial](/tutorials/) shows how to build the same kind of page step by step.

## Generate a page

The example assumes a `Book` CRUD API in the `app` module, as provided by the BookStore tutorial backend. Run from the frontend directory with your backend running. If Node does not trust your local development certificate, add `--insecure` to the commands below:

```bash
pnpm abpv proxy add --module app
pnpm abpv generate Book --dry-run
pnpm abpv generate Book
```

Generate the API proxy first. The [CLI guide](/cli/#generate) lists the generation options.

```text
src/pages/BooksPage.vue    table, editor and CRUD methods
src/routes.ts             route and menu entry
src/proxy/                generated API clients and DTOs
```

## What the generator reads

| Metadata | Page |
| --- | --- |
| Paged GET result | Record type, table and pagination |
| GET by id | Load the record before editing |
| POST/PUT body | Create/edit fields and request body |
| DTO properties and annotations | Controls and validators |
| Policies | Route and action checks |

Dates use date controls, enums use selects and booleans use checkboxes. Add relation lookups and unsupported complex fields in the page. The generated imports follow the options recorded with your proxy.

## Edit the page

Change `columns` to add or reorder fields. Use `#cell-{id}` to customize a cell. Add controls and validators to the form, then adapt `save` for your request DTO. Application pages use ordinary Vue code; module contributors are covered under [customization](/concepts/extensions).

The page uses `useListService` for query state, `useAbpForm` for values/errors and `AbpModal` for editing. `createBook` resets the editor; `editBook` reads details; `save` closes after success; `deleteBook` confirms and reloads the list. See [lists](/utilities/lists), [forms](/utilities/forms) and [modal forms](/utilities/modals) for these APIs.

## Regenerate

```bash
pnpm abpv proxy refresh --dry-run
pnpm abpv proxy refresh
pnpm abpv generate Book --force
```

`proxy refresh` updates API clients. **`generate --force` replaces the entire page**, including your edits. Commit your changes before using it, or update the maintained page directly after an API change.
