# OpenIddict Pro

## Purpose and screens {#screens}

OpenIddict Pro provides Applications and Scopes administration. Application forms manage client types, grant flows, permissions and redirect/logout URIs; scope forms manage the named resources available to clients.

| Screen / dialog | Operations |
| --- | --- |
| Applications | Create/edit/delete, permissions, access-token operation, history |
| Scopes | Create/edit/delete and history |

<DocsImage src="/images/modules/openiddict-applications.png" alt="Registered OpenIddict applications" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/openiddict-pro \
  @lsw-abpvue/audit-logging \
  @lsw-abpvue/permission-management \
  @lsw-abpvue/setting-management
```

History actions use the optional [Audit Logging host](./audit-logging#integration).

```ts
import '@lsw-abpvue/openiddict-pro/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideOpenIddictProConfig } from '@lsw-abpvue/openiddict-pro/config';

const providers = [provideOpenIddictProConfig()];
const routes = [
  lazyRoutes('/openiddict', () =>
    import('@lsw-abpvue/openiddict-pro').then(module => module.createOpenIddictProRoutes()),
  ),
];
```

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/openiddict/Applications` | `OpenIddictPro.Applications` | Applications; capital A |
| `/openiddict/Scopes` | `OpenIddictPro.Scopes` | Scopes; capital S |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `OpenIddictPro.Application` | Application list |
| `OpenIddictPro.Application.Create` / `OpenIddictPro.Application.Update` / `OpenIddictPro.Application.Delete` | Application CRUD |
| `OpenIddictPro.Application.ManagePermissions` | Client permission dialog |
| `OpenIddictPro.Application.GenerateAccessToken` | Access-token operation |
| `OpenIddictPro.Scope` | Scope list |
| `OpenIddictPro.Scope.Create` / `OpenIddictPro.Scope.Update` / `OpenIddictPro.Scope.Delete` | Scope CRUD |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| API address | `apis.OpenIddictPro.url` | OpenIddict administration API |

URI and flow controls follow the selected client type. These are server-client records; the Vue SPA uses the client selected in its environment configuration.

## Common customizations {#customizations}

`OpenIddictProConfigOptions` supports all five contributor maps for Applications (`ApplicationDto`) and Scopes (`ScopeDto`). Pass it to `createOpenIddictProRoutes(options)`.

| Public helper | Use |
| --- | --- |
| `defaultApplicationsTypeList` | Client-type choices |
| `defaultUriPattern` / `UrisValidator` | Compatible URI fields |
| `allowFlow` / `hashSetParser` | Flow-dependent fields and set-valued inputs |

Pass options to the module route factory. [Columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields) explain contributor syntax. Whole-page changes use [component replacement](/customization/replacement).
