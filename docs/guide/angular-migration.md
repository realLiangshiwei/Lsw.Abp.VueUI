---
prev:
  text: Use an existing solution
  link: /guide/existing-solution
next:
  text: Routing and navigation
  link: /concepts/routes-and-menu
---

# Migrate from Angular

Connect Angular and Vue to the same ABP backend and start with one read-only list. Keep your endpoints, DTOs, permissions and localization resources. Reimplement components, templates, services and RxJS pipelines in Vue.

## Run Angular and Vue side by side {#keep-both-frontends-during-migration}

Follow [Use an existing solution](./existing-solution) to add Vue. If Angular runs on port 4200, include `--mode keep --port 5173` when you preview and run `switch-ui`. Skip generation if your Vue frontend already exists.

1. [Check the backend settings](./existing-solution#synchronize-the-backend-and-client-database) and verify that both origins and their callbacks are registered.
2. [Start Vue](./existing-solution#start-and-verify-vue) and sign in to both frontends with the same tenant and account.
3. Open **Users** (`/identity/users`) and compare the user lists and available actions. If Identity is disabled, choose a module you can access in both applications.

## Reuse backend conventions {#preserve-the-backend-vocabulary}

Keep endpoint paths, DTO field names, localization resource names and keys. Use the proxies shipped with built-in modules and [regenerate application proxies](./backend) with the Vue UI CLI. Preserve the exact spelling of public component replacement keys such as `Identity.UsersComponent`.

For example, opening the user list requires `AbpIdentity.Users`. Creating a user also requires `AbpIdentity.Users.Create`. Check the create permission in your Vue component's `<script setup>` block.

```ts
import { usePermission } from '@lsw-abpvue/core';

const permission = usePermission();
const canCreate = permission.isGrantedRef('AbpIdentity.Users.Create');
```

Add `v-if="canCreate"` to the create button so its visibility follows the user's permissions. The backend still authorizes each request. [Policy expressions](/concepts/permissions) such as `A || B` and `A && B` keep their meaning.

## Angular and Vue API equivalents {#translate-programming-patterns}

### Data and services

| Angular | Vue UI |
| --- | --- |
| Root `@Injectable` service | Define the service with `defineService()` and get the instance with `inject()` from Core. |
| `getOne` / `getOne$` | `useConfigState().getOne('currentUser')` returns a `ComputedRef`. Read `.value` in scripts. |
| HTTP Observable | Proxies return promises. Use an `AbortSignal` to cancel requests and guard against stale results. |
| `SubscriptionService` | Pass unsubscribe functions to `useSubscriptions().add()` to run them when the scope ends. |
| Component-level `ListService` | Call `useListService()` in the component and bind the paged query with `hookToQuery()`. |

[Dependency injection](/concepts/dependency-injection) identifies services by Symbol. Import the token exported by the package and keep one instance of each shared package. Creating another token with the same name produces a different Symbol.

### Templates and routing

| Angular | Vue UI |
| --- | --- |
| Permission directive | Wrap content in `AbpPermission` or check the policy with `usePermission()`. |
| Localization pipe | Call `$t()` in templates and use the [localization service](/concepts/localization) in scripts. |
| Cell template | Cells display plain text by default. Use scoped slots or components for richer content. |
| `loadChildren` | Use `lazyRoutes()` to load module routes. |
| Route `resolve` | Use `withResolvers()` to run resolvers before entering the route. |
| Theme controls | Modules consume `theme-shared` contracts. The active theme implements the controls. |

## Move one page at a time {#migrate-one-business-slice}

1. [Register the route and menu item](/concepts/routes-and-menu) for the read-only list. Assign permissions and localization keys to each.
2. Connect the query and handle loading, empty results and errors. Compare filtering, sorting and pagination with the original page.
3. Once the lists match, add editing. Preserve validation messages, send concurrency stamps and extra properties when saving, and check the current tenant.

You can define columns and controls directly on application pages. To extend a built-in module, check its option types and configure [contributors](/concepts/extensions). If you [replace an entire component](/customization/replacement), implement the actions, dialogs and extension behavior you want to keep in the new component.

## Verify the migration {#verify-equivalent-behavior}

Use accounts with different permissions in the same tenant to check menus, restricted routes and write operations. Test validation, edit conflicts, cancellation, refresh and sign-out. Check narrow screens, right-to-left layouts (RTL) and language changes. Retire the Angular page once the corresponding Vue workflows pass.
