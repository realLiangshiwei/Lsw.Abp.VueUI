# Document titles

The title strategy builds the browser-tab title from the route title and application name. Configure the route title separately from its page heading and menu label.

## Declare route titles

```ts
const route = {
  path: '/books',
  component: () => import('../pages/BooksPage.vue'),
  meta: { title: 'BookStore::Menu:Books' },
};
```

With application name `BookStore` and a resolved title `Books`, the default result is `Books | BookStore`. The route title is localized; the application name is used as plain text. A missing title falls back to the application name. Vue Router's merged route meta supplies the active title, so declare a child title when it should differ from the parent.

## Navigation and language updates

The strategy updates after successful navigation and language changes. A refused navigation keeps the title of the displayed page. Keep the strategy as the document-title writer so redirects and language changes use the same formatting.

## Remove the application suffix

Set `disableProjectNameInTitle: true` in Core `withOptions`. Titled routes then show only their resolved title; untitled routes still show the application name. This is a root option, not route metadata. It does not alter visible branding or localize the application name.

## Provide a custom strategy

<<< ../examples/custom-title.ts

The example supplies `withTitleStrategy(CustomTitleStrategy)` to `provideAbpRouter` and registers `initializeCustomTitle` in the host providers. It produces application-first titles and explicitly listens for language changes. The replacement implements `setTitle(string | undefined)`; replacing the token means taking ownership of behavior the default previously provided.

## Register and dispose the strategy

Use DocumentService and dispose the localization subscription with the service. Register the strategy before the router first resolves it. See [routes](/concepts/routes-and-menu) and [localization](/concepts/localization).
