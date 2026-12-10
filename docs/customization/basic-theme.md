# Configure Basic Theme

Set your application’s brand, accent color and light/dark preference with the default Bootstrap-based theme.

## Appearance

<DocsImage src="/images/customization/custom-theme.png" alt="A themed application with shared controls" :width="1440" :height="1000" />

## Register the theme

Generated applications already include Basic Theme. For a manual app with Core/router configured, install its dependencies and add the provider to createAbpApp.

```bash
pnpm add @lsw-abpvue/theme-basic bootstrap bootstrap-icons
```

```ts
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@lsw-abpvue/theme-basic/style.css';
import { provideAbpThemeBasic } from '@lsw-abpvue/theme-basic';

const theme = provideAbpThemeBasic();
```

Load application CSS after these imports.

## Change the brand and accent

Set application.name and application.logoUrl in dynamic-env.json. Put a local logo in public and use its deployed path.

Override --abp-accent, --abp-accent-rgb, --abp-accent-hover and --abp-accent-soft in application CSS. Put dark variants under [data-bs-theme='dark']. For a richer logo or menu, use [branding and menus](./layout).

## Select light, dark or system

```ts
import { useThemeMode } from '@lsw-abpvue/theme-basic';

const themeMode = useThemeMode();
const useSystemTheme = () => themeMode.set('system');
const toggleTheme = () => themeMode.toggle();
```

Call useThemeMode in setup. Mode is the saved preference; resolved is the effective light/dark result. System follows operating-system changes. Basic Theme also follows localization direction for RTL.

## Layouts and individual controls

Route meta.layout selects application, account or empty. The application layout includes navigation, breadcrumbs and feedback hosts. To change one control, use [component replacement](./replacement); to supply another UI system, [implement a theme](./create-theme).
