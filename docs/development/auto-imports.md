# Automatic imports

The template uses unplugin-auto-import and unplugin-vue-components to insert static imports during the Vite build. Configure their coverage in abp-auto-imports.ts. Documentation examples use explicit imports so they also work outside this preset.

## Understand the transformation

```vue
<script setup lang="ts">
const count = ref(0);
</script>

<template>
  <AbpButton @click="count++">{{ count }}</AbpButton>
</template>
```

With the template preset active, the build imports Vue's ref and the theme contract component used here. The equivalent source without the preset is:

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { AbpButton } from '@lsw-abpvue/theme-shared';

const count = ref(0);
</script>

<template>
  <AbpButton @click="count++">{{ count }}</AbpButton>
</template>
```

Only symbols used in matching application source receive imports. The preset targets files under the application's `src` and excludes node_modules and raw/style/url requests. It is not a global JavaScript runtime or a scan of every installed package.

## Preset coverage and explicit imports

`abp-auto-imports.ts` is the application's editable source of truth. It lists Vue/Vue Router functions, selected core and theme-shared helpers, supported Abp components and selected TypeScript types. The component plugin also discovers the application's `src/components`.

Import business service classes, generated proxies, DTOs and any unlisted API explicitly. Do not assume that an API is available merely because its package is installed. Add a deliberate mapping when an application-wide shortcut is useful; prefer explicit imports in a reusable package so its build does not depend on a consumer's preset.

CSS imports remain explicit in the application entry. Resolving AbpButton imports its contract component, but a theme provider still supplies its implementation. Import syntax, component registration and dependency injection are separate concerns.

## Distinguish Vue injection from ABP injection

In the application preset, `inject` means Vue's injection function. The core injector is mapped to `injectAbp` to avoid ambiguity. Its explicit equivalent is:

```ts
import { inject as injectAbp, RestService } from '@lsw-abpvue/core';

const rest = injectAbp(RestService);
```

Automatic imports do not create an injection context. `injectAbp` still runs synchronously in setup, a provider factory or an explicit injection context. Capture the service before an event callback or await. A missing provider or a duplicated token-defining package remains a DI problem; changing the imported alias does not fix its lifetime. See [dependency injection](/concepts/dependency-injection).

## Type declarations and editor behavior

The plugins generate `auto-imports.d.ts` and `components.d.ts` at the frontend root. Keep them included by the TypeScript project. They describe the configured imports for the editor and type checker; they do not implement those imports in the running application.

Change the preset rather than generated declaration contents, then restart Vite so resolution and declarations agree. If the editor recognizes a name but the build does not, inspect whether the plugins actually run and whether the file matches their include rules. If the build works but type checking fails, inspect the generated declarations and tsconfig inclusion.

Released package source must still resolve a single copy of core and other token-defining packages. The preset disables dependency scanning by auto-import itself; source aliases and the application's Vite resolution remain responsible for package identity.

## Disable generation and build behavior deliberately

`abpv generate` reads `abpVue.autoImports` in package.json to decide whether a generated page omits common imports. `--no-auto-imports` requests explicit imports for that generated page. This flag affects emitted source; it does not remove the Vite plugins.

To stop automatic imports for the application build, remove the `abpAutoImports(...)` plugin installation from vite.config.ts and add explicit imports to affected application files. Set the package manifest preference consistently for future page generation. The helper itself does not read `abpVue.autoImports` as a runtime switch.

After changing either behavior, type-check and build the application. A declaration file left from the previous setup can otherwise hide missing runtime imports. See [CLI](/cli/) for generator options and [project structure](/development/structure) for ownership.
