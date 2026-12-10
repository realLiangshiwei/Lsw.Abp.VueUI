# Routing and navigation

Vue Router determines which component a URL renders. ABP routing adds authentication/policy guards, service scopes, replaceable page containers, document titles and application navigation metadata. A menu item and a route remain different objects; creating one does not automatically define every behavior of the other.

## Register an application route

```ts
import type { RouteRecordRaw } from 'vue-router';
import { LayoutType } from '@lsw-abpvue/core';

export const routes: RouteRecordRaw[] = [{
  path: '/books',
  component: () => import('./pages/BooksPage.vue'),
  meta: {
    title: 'BookStore::Menu:Books',
    requiresAuthentication: true,
    requiredPolicy: 'BookStore.Books',
    layout: LayoutType.application,
    routes: {
      name: 'BookStore::Menu:Books',
      iconClass: 'bi bi-book',
      order: 10,
      requiredPolicy: 'BookStore.Books',
    },
  },
}];
```

Pass routes to `provideAbpRouter`. The host installs its router after application initialization so the first navigation sees current policies. `meta.routes` can be one item or an array and is collected into RoutesService. `meta.title` describes the browser tab; page headings and menu labels have their own bindings. Use your application's actual policy and localization resource in this example.

## Route metadata and guards

| Metadata | Meaning |
| --- | --- |
| `requiresAuthentication` | Send an anonymous visitor through configured authentication |
| `requiredPolicy` | Require the policy for each matched route record |
| `layout` | Select application, account or empty layout |
| `title` | Localized document title |
| `providers` | Providers for the route injector |
| `replaceableComponent` | Page replacement contract used by the route container |
| `hideBreadcrumb` | Hide the application breadcrumb for an intentionally self-navigating page |

Authentication navigation and policy refusal are separate. Policies on matched parents also apply. The default forbidden route must not itself require the policy being refused, or it would loop. Hiding a menu or breadcrumb does not protect the URL or API.

## Lazy module routes and config entries

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes()),
);
```

Keep the module's config provider in startup while loading its pages lazily. `lazyRoutes` creates a wildcard placeholder so cold deep links such as `/identity/users` can load the module, add real records, remove the placeholder and resolve the same URL again.

Register a module prefix once. Installing both OSS and PRO factories for the same domain or adding a second placeholder can make options and route ownership ambiguous. The CLI selects compatible module registrations; manually integrated applications must preserve that exclusivity.

## Navigation tree identity and changes

RoutesService stores a named navigation tree. `name` is its stable identity and usually also a localization key; `parentName` groups children, `path` is optional for groups, and `order` controls ordering. `requiredPolicy` and `invisible` filter visible navigation reactively. Do not use a translated caption as an identity.

Use the public tree methods such as `add`, `patch` and `remove` to modify entries after module config registration. Adding a navigation entry does not create its Vue route. Removing a menu item does not remove the route. Application navigation, header widgets and user-menu commands have distinct registries; [layout customization](/customization/layout) covers their presentation and insertion points.

## Read and update navigation deliberately

| RoutesService API | Contract |
| --- | --- |
| flat / tree | Computed refs of all stored items and their parent/child tree |
| visible | Policy/invisibility-filtered tree |
| groupedVisible | Grouped visible roots, or undefined when no root declares a group |
| add(items) | Add entries, replacing existing entries with the same name |
| patch(name, props) | Patch a named item; return false when absent |
| remove(names) | Remove named entries and all descendants |
| removeByParam(props) | Remove matching entries and descendants; empty criteria does nothing |
| find(predicate) / search(props) | First depth-first match in the unfiltered tree, or null |
| hasChildren(name) | Whether that item has children in the visible tree |
| refresh() | Republish derived state; ordinary reactive updates do not require it |

A hidden or denied parent removes its branch from visible navigation, even if a child is independently granted. A child naming a missing parent cannot appear as a new root. Search/find inspect the stored tree rather than proving that a user may navigate to that result.

`group` applies to root grouping; ungrouped roots join the configured othersGroup only when grouping is active. `breadcrumbText` can supply a separate breadcrumb label. Defaults sort by order, treating a missing order as zero. Core's `withCompareFunc` supplies an alternate comparator for navigation trees; provide it during startup, before these services capture it. It also affects shared tab trees using that comparator, so keep the ordering contract consistent.

## Scopes, resolvers and replaceable pages

`meta.providers` declares providers for a matched route record. `withResolvers` runs the supplied work in the matching injector and awaits it before the route is shown; resolve needed services before an awaited operation. Resolvers run in parallel with one another, so do not express an ordering dependency between separate resolver callbacks.

`AbpRouterOutlet` provides the matching route injector to child components through the Vue tree. `AbpDynamicLayout` selects the layout; a plain `RouterView` inside that layout does not establish route injection. Built-in module parent routes already use the outlet. For an application page with route providers, add an outlet parent and render the page as its child:

```ts
import { defineToken } from '@lsw-abpvue/core';
import { AbpRouterOutlet } from '@lsw-abpvue/core/router';

export const REPORT_CONTEXT = defineToken<string>('REPORT_CONTEXT');
export const reportRoute = {
  path: '/reports',
  component: AbpRouterOutlet,
  meta: { providers: [{ provide: REPORT_CONTEXT, useValue: 'reports' }] },
  children: [{ path: '', component: () => import('./pages/ReportsPage.vue') }],
};
```

Place this in `src/routes.ts` and add `reportRoute` to its existing routes array. `ReportsPage` can import the exported `REPORT_CONTEXT` token and resolve it with Core's `inject` during setup to obtain `'reports'`.

Within a module's outlet, `AbpReplaceableRouteContainer` selects its replacement page. That page inherits the route scope but must provide any page-local command/state implementation it replaces. See [DI](/concepts/dependency-injection) and [component replacement](/customization/replacement).

## History, deep links and titles

Web history is the default. The server must return the SPA shell for valid frontend routes while preserving real API and static-asset responses. `withRouterHistory(createWebHashHistory())` can select hash history when the host cannot support route fallback. Supply an appropriate history/base for a deliberate subpath deployment rather than changing only menu paths.

The title strategy runs after successful navigation and updates on culture changes. Failed navigation retains the current title. Customization is described in [document titles](/core/title-strategy). Breadcrumbs follow route/menu metadata and should remain available unless the page supplies a complete alternative navigation model.

## Related topics

Use [layout customization](/customization/layout) for sidebar/navbar presentation, [document titles](/core/title-strategy) for tab titles and [troubleshooting](/guide/troubleshooting) for failed navigation or deep links.
