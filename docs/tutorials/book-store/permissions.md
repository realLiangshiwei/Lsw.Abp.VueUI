# 5. Delete books and apply permissions

In this chapter you will add confirmed deletion and make the page commands follow the signed-in user's permissions. The backend's sample policies already exist; we will connect the Vue page to them.

## Move the workspace into a component

Create `vue/src/components/BookWorkspace.vue` with the source below. It continues the previous page and replaces the Edit button with an actions menu containing the permitted commands:

<<< ../../examples/book-store/components/BookWorkspace.vue

Keep `src/components/BookEditor.vue` from the previous chapter. The workspace now passes `enforce-permissions`, so its open/save methods check the operation policy as well as author-read access.

Next replace `vue/src/pages/BooksPage.vue` with this small page boundary:

<<< ../../examples/book-store/pages/BooksPagePermissions.vue

The wrapper renders a workspace only for an authenticated user with book-read access. Its key changes with the user, tenant or relevant grants; a new context receives a fresh list and editor instead of retaining the previous context's records or draft. Destroying the old workspace aborts its pending work. The list and form themselves remain the components you built in the previous chapters.

## Understand the actions and confirmation

`actions` is computed from the current grants. Edit also needs `BookStore.Authors` because the editor must read author choices. Delete only needs the book delete policy. The action column disappears when neither operation is available; `AbpGridActions` does not filter a plain action array automatically.

`deleteBook` awaits a warning dialog. Only `ConfirmationStatus.confirm` permits deletion; closing the dialog or choosing Cancel returns without writing. The policy is checked again after confirmation, since the user may leave the workspace or lose permission while the dialog is open. A successful DELETE shows a toast and reloads the first page, including the new total count.

The frontend checks improve navigation and feedback. The backend's `BookAppService` independently applies `BookStore.Books` and the relevant write policy, so hiding a button is not the authorization boundary. Read the [permission subject](/concepts/permissions) for expressions, reactive checks and route behavior.

## Keep the route protected

Find the existing `/books` route in `vue/src/routes.ts` and keep this entry:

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

`requiredPolicy` protects navigation and filters the menu entry. The menu label uses the localization resource; the policy name is an exact backend identifier. See [routes and menus](/concepts/routes-and-menu) for the full metadata model.

## Try a read-only role

While signed in as admin, open **Administration → Identity management → Roles**. Create a `book-reader` role, open its Permissions action, and grant **BookStore → Book Management** without Create/Edit/Delete. Create a user with that role from Users, then sign out and sign in as the new user. Keep the administrator account unchanged so you can continue the course.

The reader should see the list without New book or write actions. For an editor role, also grant `BookStore.Authors` (author read), along with the desired book write policies; otherwise the editor's author request would be forbidden.

<DocsImage src="/images/tutorials/book-store/permissions.png" alt="The Books page for a read-only role" :width="1440" :height="1000" />

Sign back in as admin, create an identifiable test book, and delete it from Actions. Choose Cancel once to keep it, then confirm to remove it. The list reloads with the updated count.

[← Book editor](./book-editor) · [Next: localization and the finished page →](./localization)
