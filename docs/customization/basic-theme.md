# Configure Basic Theme

The CLI already registers Basic Theme in `src/main.ts`. To customize a generated app, start with the name, logo and colors. If you are adding the theme to an existing Vue app, [register it first](#register-the-theme).

## Appearance

<DocsImage src="/images/customization/custom-theme.png" alt="A themed application with shared controls" :width="1440" :height="1000" />

## Change the brand and accent

1. Edit `application.name` in `public/dynamic-env.json`. Reload the app to see the new name in the default logo.
2. To use an image, put it in `public/` and set `application.logoUrl` to its deployed URL. For example, `public/logo.svg` becomes `/logo.svg` when the app is hosted at the domain root. Include the deployment subpath if needed. The name becomes the image’s alternative text.
3. Create `src/brand.css` with the variables below. In `src/main.ts`, add `import './brand.css'` after the theme styles. Check a primary button in both light and dark modes.

```css
:root,
[data-bs-theme='light'] {
  --abp-accent: #0f766e;
  --abp-accent-rgb: 15, 118, 110;
  --abp-accent-hover: #115e59;
  --abp-accent-soft: #ccfbf1;
}

[data-bs-theme='dark'] {
  --abp-accent: #0e7490;
  --abp-accent-rgb: 14, 116, 144;
  --abp-accent-hover: #155e75;
  --abp-accent-soft: #12303b;
}
```

Keep `--abp-accent-rgb` in sync with the hex color. To change the logo markup or add menu items, see [branding and menus](./layout).

## Select light, dark or system

Call `useThemeMode()` in a component’s `<script setup>`. Bind these handlers to your theme controls.

```ts
import { useThemeMode } from '@lsw-abpvue/theme-basic';

const themeMode = useThemeMode();
const useSystemTheme = () => themeMode.set('system');
const toggleTheme = () => themeMode.toggle();
```

`themeMode.mode.value` is the saved preference. With `system`, `themeMode.resolved.value` follows the operating system and returns `light` or `dark`. `toggle()` switches from the displayed mode to the other one and saves that choice. Basic Theme also follows the current language’s text direction.

## Register the theme

If you have already configured [Core and the router](/modules/manual-integration), make sure the following packages are installed.

```bash
pnpm add @lsw-abpvue/account-core @lsw-abpvue/theme-shared \
  @lsw-abpvue/theme-basic bootstrap bootstrap-icons
```

Add these imports to `src/main.ts`. Load your application’s CSS last.

```ts
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import '@lsw-abpvue/theme-basic/style.css';
import { provideAbpThemeBasic } from '@lsw-abpvue/theme-basic';
```

Add `provideAbpThemeBasic()` once to the `providers` array in `createAbpApp`, after the router and before any control overrides. This registers the shared services, controls and layouts.

## Layouts and individual controls

Use [`meta.layout`](/concepts/themes#route-layout) to choose an application, account or empty layout for one route. To change a shared control, [register an override](./replacement#replace-one-theme-control). To supply your own controls and layouts together, [implement a theme](./create-theme).
