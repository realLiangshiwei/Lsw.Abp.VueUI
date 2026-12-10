# Migrate from Angular

Migration preserves the ABP backend contract while replacing the frontend implementation. Backend DTOs, policy expressions, localization keys and public replacement keys can be reused. Angular components, injectables, RxJS pipelines and templates need a deliberate Vue implementation; `switch-ui` does not translate them.

## Keep both frontends during migration

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
abpv switch-ui --mode keep --port 5173
```

Review the preview, reseed the OpenIddict client with DbMigrator and allow both origins. Verify Vue sign-in and one built-in module before moving business pages. Keep the old frontend available until the corresponding Vue flows pass the same backend scenarios. See [existing solutions](./existing-solution).

## Preserve the backend vocabulary

Use the same endpoint paths, DTO fields, localization resource/key names and authorization policies. Expressions such as `A || B` and `A && B` retain their policy meaning. Replaceable component values such as `Identity.UsersComponent` are interoperability contracts, not class names to rename for Vue.

Regenerate business proxies with the Vue CLI instead of copying Angular generated services. The DTO shape comes from the backend, but calls return promises and accept Vue client's request options. Do not add a second set of built-in module proxies when the module package already exports them.

## Translate programming patterns

| Angular pattern | Vue UI pattern and consequence |
| --- | --- |
| Injectable class/decorator | `defineService` factory and exported service token; registration through providers. |
| `getOne` / `getOne$` | One `ComputedRef` API; `.value` reads the current snapshot. |
| Observable request | Promise with an `AbortSignal`; arrange request cancellation and stale-result protection. |
| Structural permission directive | `AbpPermission` or `usePermission`; authorization also remains on the server. |
| Localization pipe | Reactive `$t()` / localization service. |
| `TemplateRef` for cell rendering | Scoped slots or a typed Vue component. |
| HTML-returning cell resolver | Plain text by default; rich cells use a component. |
| Component-level ListService | `useListService()` scoped to the component. |
| SubscriptionService | Vue effect scope and `useSubscriptions` cleanup. |
| `loadChildren` | `lazyRoutes()` with a module route factory. |
| Router resolve | Guard/resolver integration such as `withResolvers()`. |
| UI-library-specific theme contracts | `theme-shared` public contracts; actual control implementation belongs to a theme. |

A token is a JavaScript Symbol/object identity. All shared packages must resolve to one instance; duplicate installed copies can break injection even when their printed token names match. Do not reproduce the same token locally by name.

## Migrate one business slice

Pick a read-only page first. Generate its business proxy, add a route with the original permission/localization metadata, then implement query, loading and empty states. Add editing only after list behavior matches. For writes, preserve validation messages, concurrency stamps, extra properties and tenant context.

Application-owned Vue pages can directly define their columns and controls. An Angular extensible page does not imply that every new application page needs a contributor system. Use contributors when extending a reusable or built-in module; compare the actual module option type before moving configuration. PRO module extension maps are not uniformly identical.

For a complete page replacement, explicitly decide which default command handlers, modals and extension context the new page will reuse. A replacement key alone does not re-create the original page's behavior. See [replacement](/customization/replacement).

## Verify equivalent behavior

Test the same account/tenant against both frontends: visible menus, denied routes, list filters/sorting/paging, create/update validation, conflicts, cancellation, refresh and logout. Check a narrow viewport, RTL and language changes. Match business outcomes rather than DOM markup or CSS classes.

Read [dependency injection](/concepts/dependency-injection), [routing and navigation](/concepts/routes-and-menu), [localization](/concepts/localization) and [API proxies](/guide/backend) for the complete Vue contracts. [Module guides](/modules/) document module-specific differences and integration requirements.
