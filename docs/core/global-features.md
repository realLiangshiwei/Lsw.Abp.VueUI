# Global features

Global features describe capabilities enabled by the backend solution. Read them alongside tenant features and policies when a module uses all three conditions.

## The enabled-feature set

The source is `application-configuration.globalFeatures.enabledFeatures`. `FeatureService.isGlobalEnabled(name)` returns a `ComputedRef<boolean>` that tests exact membership in that set. It performs no additional feature endpoint request, quota conversion or permission lookup. Unknown/missing names are false.

Feature names are backend identifiers, not localization keys. Do not assume the global feature and tenant feature share a name just because they control related business behavior.

## Read independent conditions

```ts
import { computed } from 'vue';
import { useFeature, usePermission } from '@lsw-abpvue/core';

const features = useFeature();
const permission = usePermission();
const subsystem = features.isGlobalEnabled('BookStore.PrintingSystem');
const enabled = features.isEnabled('BookStore.Printing');
const canPrint = computed(() => subsystem.value && enabled.value &&
  permission.isGranted('BookStore.Books.Print'));
```

The names above are example backend definitions. A control can bind `v-if="canPrint"`. A contribution can read the same computed state from its visible/executable predicate. The three conditions answer solution availability, tenant enablement and user authorization respectively; include only those required by the backend's contract.

## Module activation and access

Module providers can apply global-feature conditions to menus, routes, settings tabs and hosts. Keep global-feature checks in those predicates/guards and policy expressions in requiredPolicy. Each name must match its backend definition.

## Changes, refresh and administration

The backend solution controls global enablement. After changing it, refresh application configuration so computed consumers update, and close workflows whose capability disappeared. Feature Management edits tenant/edition values; global-feature setup belongs to the backend module.

See [settings and features](/core/settings-features) and the [module catalog](/modules/) for the corresponding tenant and module contracts.
