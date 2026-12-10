# Authorization and permissions

Authorization in the frontend describes what the current user may see or invoke. The source is `auth.grantedPolicies` in application configuration. The frontend does not derive grants from role names and does not replace server authorization.

## Policy names and effective grants

Policies are stable backend identifiers, such as `AbpIdentity.Users.Create`, not translated labels. An authenticated user may still lack a policy. A true value in the current session's granted-policy map grants that name; absent/false names are denied. Permission Management edits grants in a backend scope, while PermissionService reads the resulting active configuration.

Permissions, tenant features and global features answer different questions. Granting a policy does not enable a disabled feature, and enabling a feature does not grant the user a policy. Combine only the mechanisms required by the actual backend capability.

## Imperative and reactive checks

```ts
import { computed } from 'vue';
import { usePermission } from '@lsw-abpvue/core';

const permission = usePermission();
const mayCreate = permission.isGrantedRef('AbpIdentity.Users.Create');
const mayEditOrDelete = computed(() => permission.isGranted(
  'AbpIdentity.Users.Update || AbpIdentity.Users.Delete',
));
```

`isGranted` returns the result now. In script-created UI state wrap it in computed, or use `isGrantedRef`, which accepts a value, ref or getter. Do not save a boolean once during module import and expect it to update after login or tenant switch. `filterByPolicy(items)` filters items with a `requiredPolicy` field for the moment it runs; it is not a reactive collection by itself.

## Expression grammar and empty policies

A policy expression supports names, `&&`, `||` and parentheses. AND binds more tightly than OR; parentheses make combined requirements explicit. It does not support JavaScript evaluation, functions or arbitrary operators. Invalid expressions are denied and produce a development warning. Unknown names are denied.

An empty or undefined policy is granted by convention: it means no policy condition was declared. Therefore a missing configuration value must not accidentally turn a protected action into an empty policy. Known-policy typing can improve editor checks, but runtime authorization still depends on actual backend names and grants.

## Routes, menus and action controls

```ts
const route = {
  path: '/reports',
  component: () => import('./pages/ReportsPage.vue'),
  meta: {
    requiresAuthentication: true,
    requiredPolicy: 'BookStore.Reports',
    routes: {
      name: 'BookStore::Menu:Reports',
      requiredPolicy: 'BookStore.Reports',
      order: 20,
    },
  },
};
```

`requiresAuthentication` controls login navigation. `meta.requiredPolicy` is checked by the router for every matched record; parent and child requirements all apply. `meta.routes` contributes navigation metadata, and menu visibility is filtered separately. Declaring only a hidden menu is not route protection.

`AbpPermission` and permission-aware contributions control rendering. A click handler should recheck a permission before a sensitive operation when session state may have changed since rendering. Disabling/hiding a button is a user-interface decision; the API must still authorize the operation independently.

## Refresh after changing grants

After changing the active user’s grants, await ConfigStateService.refreshAppState so permission computed values update. Editing another user’s grants leaves the administrator’s active grants unchanged.

When identity changes, cancel former-identity requests and close drafts whose access no longer applies. [Request lifecycle](/utilities/requests) demonstrates the page-side handling.

## Grant administration

For a denied operation, compare the effective grant, matched route requirements and endpoint policy. [Permission Management](/modules/permission-management) explains grant editing; [authentication](/guide/authentication) covers session failures.
