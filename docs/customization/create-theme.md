# Implement a theme

Create a theme package to render existing modules with another UI library. For a smaller change, see [Replace one theme control](./replacement#replace-one-theme-control).

## 1. Implement the controls

`ABP_COMPONENT_KEYS` in `@lsw-abpvue/theme-shared` lists the 13 controls a theme implements. Start with form controls such as [Input](/components/input) and [Select](/components/select), then move on to controls with more complex interactions, such as [Tree](/components/tree) and [Modal](/components/modal).

- Use the shared prop, event and slot types. Emit model updates with the value types specified in the [component guides](/components/).
- Associate labels and errors with the underlying input. Preserve keyboard interaction and focus management.
- Use `useModal` to handle close requests when a form has unsaved changes or a submission is in progress. Call the footer slot’s `close` function from the Cancel button.

Keep the UI library, styles and icons in the theme package. Application modules continue to import controls from `@lsw-abpvue/theme-shared`. See [package dependencies](/concepts/packages).

## 2. Register controls and layouts

Supply a Vue component for each of the three [layouts](/concepts/themes#route-layout), `application`, `account` and `empty`. Render page content through the default slot. The following `provideCustomTheme` function registers the controls and layouts together.

<<< ../examples/custom-theme.ts

In the `providers` array in `src/main.ts`, replace `provideAbpThemeBasic()` with `provideCustomTheme(controls, layouts)` and import the new theme’s stylesheet. If your layouts use different component keys, map them with `DYNAMIC_LAYOUTS` from `@lsw-abpvue/core/router`.

## 3. Display navigation and feedback

The application layout reads sidebar entries from `RoutesService`, navbar items from `NavItemsService` and user menu entries from `UserMenuService`.

Include components for notifications, confirmations and page alerts. Each component needs to share an injector scope with its service to read the same state. Basic Theme uses the following components.

| Service | Basic Theme component |
| --- | --- |
| `ToasterService` | [`AbpToastHost`](/components/toast-host) |
| `ConfirmationService` | [`AbpConfirmHost`](/components/confirm-host) |
| `PageAlertService` | `AbpPageAlerts` |

## 4. Verify the theme

Describe the theme with `ThemeUnderTest` from `@lsw-abpvue/theme-shared/testing` and pass it to `runThemeContractTests` to run the control contract tests. Then open an existing module and check navigation, form editing, confirmation on cancel and notifications after saving.
