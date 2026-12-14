# Themes

A theme defines page layouts and the appearance of controls. Application modules use the control interfaces in `@lsw-abpvue/theme-shared`. Each theme implements those interfaces, so the same module pages can run with different themes.

Applications created with the CLI use the Bootstrap-based [Basic Theme](/customization/basic-theme) by default.

## Customization options

| Goal | Guide |
| --- | --- |
| Change the logo, accent color or color mode | [Configure Basic Theme](/customization/basic-theme) |
| Adjust the sidebar, navbar or user menu | [Branding and menus](/customization/layout) |
| Choose a layout for one page | [Route layouts](#route-layout) |
| Change a control such as the date picker throughout the app | [Replace one theme control](/customization/replacement#replace-one-theme-control) |
| Change the structure of a page or layout component | [Wrap or replace a component](/customization/replacement) |
| Build controls and layouts with another UI library | [Implement a theme](/customization/create-theme) |

## Route layouts {#route-layout}

Set `meta.layout` on a route to choose a page layout. Basic Theme provides three layouts.

| `meta.layout` | Page content |
| --- | --- |
| `application` | Sidebar, navbar, breadcrumbs and page content |
| `account` | Logo, language selector and a centered account form |
| `empty` | Page content without application navigation |

To see the home page without navigation, add a route after the `routes` array in the generated `src/routes.ts` file.

```ts
routes.push({
  path: '/preview',
  component: HomePage,
  meta: { layout: 'empty' },
});
```

Open `/` and `/preview`. Both routes render the same `HomePage` component with different layouts. Changing the layout leaves route permissions unchanged.

`AbpDynamicLayout` in `src/App.vue` checks the current route and its parents for the nearest layout setting, then checks the [menu tree](./routes-and-menu). If neither specifies a layout, the generated application uses `application`.
