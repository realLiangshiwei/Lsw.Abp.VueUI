# 5. Delete books and apply permissions

Keep the [editor](./book-editor) and add a **Delete** action with a confirmation dialog. Give a reader access to the same page and check that they can browse books without seeing editing controls.

## Keep the route protected

Find the existing `/books` entry in `vue/src/routes.ts`. Check that it still has the following metadata. You only need one Books route.

```ts
{
  path: '/books',
  component: () => import('./pages/BooksPage.vue'),
  meta: {
    title: 'BookStore::Menu:Books',
    requiredPolicy: 'BookStore.Books',
    routes: { name: 'BookStore::Menu:Books', order: 2, iconClass: 'bi bi-book' },
  },
},
```

`requiredPolicy` controls access to the route and visibility in the sidebar. `BookStore.Books` must match the policy name on the backend. `BookStore::Menu:Books` is the translation key for the menu label. See [routes and menus](/concepts/routes-and-menu) for the other options.

## Show only the permitted actions

Create `BookWorkspace.vue` in `vue/src/components`. This component brings together the table, pager and editor. It replaces the single **Edit** button with an **Actions** menu.

::: details Complete source for BookWorkspace.vue
<<< ../../examples/book-store/components/BookWorkspace.vue
:::

Start with `canCreate` and `actions`. For a user with `BookStore.Books`, the following grants determine what appears.

- **New book** requires `BookStore.Books.Create` and `BookStore.Authors`.
- **Edit** requires `BookStore.Books.Edit` and `BookStore.Authors`.
- **Delete** requires `BookStore.Books.Delete`.

**New book** and **Edit** both load the author list, so they require `BookStore.Authors`. Passing `enforce-permissions` to `BookEditor` makes it check these grants again when opening and saving.

`BookWorkspace` passes the permitted actions to `AbpGridActions`. When the user can neither edit nor delete, it hides the entire column. The backend checks [permissions](/concepts/permissions) on every request.

## Confirm a deletion

In `deleteBook`, the warning dialog includes the book’s name. The code checks the answer before calling `books.delete`.

```ts
if (
  answer !== ConfirmationStatus.confirm ||
  lifetime.signal.aborted ||
  !permission.isGranted('BookStore.Books.Delete')
)
  return;
```

Closing the dialog or choosing **Cancel** keeps the book. Even after confirmation the request only proceeds if the workspace is still active and the user still has permission. A successful deletion shows a notification and calls `list.get()` to reload the first page and update the total.

## Reset the page when the user changes

Replace `vue/src/pages/BooksPage.vue` with this small wrapper.

<<< ../../examples/book-store/pages/BooksPagePermissions.vue

`canRead` allows only signed-in users with `BookStore.Books` to see the workspace. A change to the user, tenant or relevant grants changes `sessionKey`. Vue then unmounts the old workspace, clearing its rows and draft and cancelling any pending requests.

## Try a read-only role

1. As the development administrator, open **Administration → Identity management → Roles** and create a role named `book-reader`.
2. Open **Permissions** for the role. Under **BookStore**, grant **Book Management** and leave **Create**, **Edit** and **Delete** unchecked.
3. In **Users**, create a separate test user with only the `book-reader` role. Keep your administrator account unchanged.
4. Sign out and sign in as the test user. Open **Books**. The table and paging should work, with no **New book** button or **Actions** column.

<DocsImage src="/images/tutorials/book-store/permissions.png" alt="A reader can browse books without a New book button or an Actions column" :width="1440" :height="1000" />

## Test deletion as the administrator

1. Sign back in as the administrator and create a temporary book called `Delete me`.
2. Choose **Actions → Delete** on that row. Check the title in the dialog and choose **Cancel**. The book should remain in the list.
3. Repeat and confirm. The book should disappear and `totalCount` in the next list response should decrease by one.

The warning uses the book name inside a translated message. Next, [add your own translations](./localization) and format the prices and dates.
