# Services and composables

Use injected services for shared behavior and state, and composables for Vue setup integration or page-local state. The table below links each framework API to its subject guide.

## Choose the owner before the API

| Concern | Recommended owner | Reason |
| --- | --- | --- |
| Current user, policies, effective settings | Existing framework services | One refreshed source of truth |
| Reusable application rules or shared state | An injected application service | Explicit dependencies and lifetime |
| Filter text, selected rows, open modal | A component/composable scope | State leaves with its screen |
| Parent/child value and events | Props, emits and v-model | Vue expresses the relationship directly |
| Notification of a completed change to independent consumers | EventBusService | Publishers do not own consumer behavior |
| Workflow requiring completion or a result | An explicit awaited method | Callers can observe success and failure |

Use a plain function for stateless transformation. Not every helper needs injection. Avoid duplicating framework state in a global store: a copied grant or tenant id can outlive the refresh that changed it.

## Capture services, then handle events

```ts
import { inject, PermissionService, RestService, type PagedResultDto } from '@lsw-abpvue/core';
import { computed } from 'vue';

const rest = inject(RestService);
const permission = inject(PermissionService);
const canRead = computed(() => permission.isGranted('AbpIdentity.Users'));

const readCatalogue = () => rest.request<never, PagedResultDto<{ id: string; name: string }>>({
  method: 'GET',
  url: '/api/app/documentation-catalog',
  params: { skipCount: 0, maxResultCount: 10 },
});
```

Place this code in `<script setup>` or a composable called synchronously from setup. The endpoint is an application example, not a framework API. `readCatalogue` can run later because it retains the service. Do not call `inject` inside a click handler, after an await, or at module scope.

Reactive service properties are refs/computed refs. In script, read `.value`; Vue templates unwrap them where applicable. A snapshot is for a single imperative decision. Use a computed or the service's reactive helper for a UI that must follow a later configuration refresh.

## Find the canonical subject

| Subject | Public APIs | Documentation |
| --- | --- | --- |
| Application creation | createAbpApp, provideAbpCore, provideAppInitializer | [Startup](/development/startup) |
| Dependency ownership | defineToken, defineService, inject, provideAbp | [Dependency injection](/concepts/dependency-injection) |
| Configuration and session | ConfigStateService, SessionStateService, EnvironmentService | [State](/concepts/state) |
| Authentication | AuthService, provideAbpOAuth | [Authentication](/guide/authentication) |
| Identity and tenancy | useCurrentUser, useMultiTenancy | [Current user](/core/current-user), [tenancy](/core/multi-tenancy) |
| Authorization | PermissionService, usePermission | [Permissions](/concepts/permissions) |
| Settings and capabilities | useSetting, useFeature | [Settings/features](/core/settings-features), [global features](/core/global-features) |
| Language and text | LocalizationService, useLocalization | [Localization](/concepts/localization) |
| Navigation | RoutesService, lazyRoutes, withResolvers | [Routes and menus](/concepts/routes-and-menu) |
| Server communication | RestService, useRest, generated proxies | [HTTP](/core/http), [API proxies](/guide/backend) |
| Independent change notifications | EventBusService, defineEvent | [Event bus](/core/event-bus) |
| Page behavior | useListService, useAbpForm, useRecordEditor | [Lists](/utilities/lists), [forms](/utilities/forms), [record editor](/components/record-modal) |
| UI feedback | useToaster, useConfirmation, usePageAlert | [Notifications](/utilities/notifications), [page alerts](/utilities/page-alerts) |
| Concurrency and cleanup | useLatest, useDebounceFn, useSubscriptions | [Request lifecycle](/utilities/requests) |
| Module customization | useExtensions, ReplaceableComponentsService | [Extensions](/concepts/extensions), [replacement](/customization/replacement) |

Composables such as `useRest()` resolve the corresponding service; they do not create an independent HTTP stack. Page-local helpers such as `useLatest()` have their own state and cleanup rules. Check each subject before assuming that every `use*` function has the same ownership model.

## Providers configure runtime behavior

A token identifies a value or service. A provider tells an injector how to supply it. A provider function groups those registrations; a `withXxx` function usually configures that provider's installation. These are runtime DI concepts, distinct from backend feature values, global feature names and build-time auto-imports.

Register application-wide infrastructure with `createAbpApp` providers. Use component or route providers only for intentional local behavior. A root-default service resolves its own dependencies at the root; overriding one of its dependencies in a child does not rebuild the root service. See [resolution and scope](/concepts/dependency-injection).

Install a capability once according to its provider contract. Do not assume repeating `withOptions` merges options: core's single-kind features reject duplicate registration, while repeatable localization contributions are handled deliberately.

## Own completion and cleanup

Resolve dependencies synchronously, then make the asynchronous boundary explicit. Await a save before displaying success or publishing a completed-change event. Use request cancellation/latest-result handling for data that can be superseded. Recheck user/tenant context before committing results across an identity transition.

Components own Vue scope disposal; services own `onServiceDestroy` callbacks. Register listener unsubscribe functions and cancel active work with the correct owner. A root service should not capture a component's transient state indefinitely. See [request lifecycle](/utilities/requests) and [event bus](/core/event-bus).

Use public imports and explicit type imports in reusable libraries. The application preset may shorten source syntax, but does not replace provider registration. Compare installed package versions with [release notes](/release/releases) before adopting an example.
