# Application configuration and state

Application configuration describes the active visitor’s identity, tenant, policies, texts, settings, features and object extensions. ConfigStateService exposes that backend description through reactive selectors.

## Three different state owners

| Owner | Examples | Source of truth |
| --- | --- | --- |
| `EnvironmentService` | API addresses, issuer, client id, application name | Host deployment configuration |
| `SessionStateService` | Selected tenant, language, browser session id | Browser session choice, coordinated with backend responses |
| `ConfigStateService` | Current user, granted policies, effective values and texts | ABP framework endpoints for that session |

A local tenant selection is not proof of authenticated tenant access. A stored access token is not a replacement for a configuration response. Business query results, editing drafts and selected rows belong to their page/domain state.

## Read reactive values and snapshots

```ts
import { inject, ConfigStateService } from '@lsw-abpvue/core';

const config = inject(ConfigStateService);
const user = config.getOne('currentUser');
const policies = config.getDeep<Record<string, boolean>>('auth.grantedPolicies');
const userAtThisMoment = config.snapshot().currentUser;
const refresh = () => config.refreshAppState();
```

`getAll`, `getOne`, `getDeep`, settings and feature selectors return ComputedRefs. Read `.value` in script, or bind them in templates. Keep the computed object rather than copying a property once. `snapshot()` returns the current value for imperative checks; a variable assigned from it does not automatically become reactive. `getDeep<T>` is a caller-supplied type assertion, not runtime validation of a backend path.

## Session choices and persistence

SessionStateService is the persisted browser choice, not the server's current-user record. Core calls its idempotent init during startup; ordinary pages consume it rather than running another bootstrap.

| API | Meaning |
| --- | --- |
| getLanguage / getLanguage$ | Current language choice as a snapshot/computed ref |
| setLanguage | Store the choice; LocalizationService coordinates culture loading |
| onLanguageChange | Observe the choice and receive an unsubscribe function |
| getTenant / getTenant$ | Selected tenant or null, as snapshot/computed ref |
| setTenant | Store a tenant selection; does not itself authenticate it |
| onTenantChange | Observe tenant choices and receive an unsubscribe function |
| getSessionId | Read or lazily create the persisted browser session identifier |

The default implementation persists under abpSession and follows same-origin storage changes from other tabs. A language choice also updates the browser culture cookie/document language. The browser session id is not an authorization-server session id or access token. Storage fallback can limit persistence; see [platform services](/utilities/platform).

For UI language changes, use LocalizationService.setLanguage so the async loading contract is visible. For tenant selection, use the account integration or deliberately coordinate the [tenancy transition](/core/multi-tenancy). Writing a session choice alone does not guarantee that effective policies/configuration already belong to that choice.

## What is loaded and normalized

A refresh requests `/api/abp/application-configuration` without embedded localization resources, then requests `/api/abp/application-localization` for the selected/effective culture. Texts are merged before the complete state is published. Missing collections and common booleans receive safe empty defaults, such as `{}` policies, empty roles/languages and false authentication.

These defaults make consumers stable during startup; they do not assert that a backend capability exists. A missing setting remains undefined and an unknown policy is denied. A backend response is still the transport contract: TypeScript describes it but cannot validate every arbitrary extra property.

## Refresh and identity transitions

Await `refreshAppState()` after a custom operation that changes the active session's effective configuration. Overlapping refreshes use latest-result semantics: older reads are aborted and cannot overwrite the newest result. Existing computed selectors observe the replacement.

OAuth coordinates refresh after login/logout and reconciles sessions; language changes refresh localization without replacing business state. `readAppState(config?)` obtains a candidate description without publishing it, which supports verified session transitions. `clearIdentity()` immediately removes authenticated user/policy/settings data while preserving needed localization/tenancy context. These lower-level methods are for orchestration, not for manufacturing permission grants in application code.

## Updates, tests and application stores

`onUpdate(callback)` observes configuration changes and returns an unsubscribe function. Components should collect it with `useSubscriptions`; services should register it with `onServiceDestroy`. Prefer existing selectors when a computed value is sufficient.

`setState(dto)` replaces and normalizes state and cancels a pending refresh. It is useful for controlled tests or a host that deliberately owns bootstrap. It is not a persistence API: a server refresh replaces local edits, and the backend still enforces its actual authorization. Pinia or another application store can coexist with Core; keep only business data there and derive identity from framework services rather than duplicating it.

## Use the state owner

Read current user, tenancy, permissions and texts from their reactive services. Keep business rows, selections and drafts with their owning page or domain store. See [current user](/core/current-user), [multi-tenancy](/core/multi-tenancy) and [localization](/concepts/localization).
