# OpenIddict Pro

## Purpose and screens {#screens}

Use OpenIddict Pro to manage client applications and scopes. Configure each client’s type, grant flows, permissions and redirect URIs for sign-in and sign-out. Scopes define the named resources available to clients.

| Screen / dialog | Operations |
| --- | --- |
| Applications | Create/edit/delete, permissions, access-token operation, history |
| Scopes | Create/edit/delete and history |

<DocsImage src="/images/modules/openiddict-applications.png" alt="Registered OpenIddict applications" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

```bash
pnpm add @lsw-abpvue/openiddict-pro \
  @lsw-abpvue/audit-logging \
  @lsw-abpvue/permission-management \
  @lsw-abpvue/setting-management
```

To view entity history, [configure Audit Logging](./audit-logging#integration) and mount `EntityHistoryHost`.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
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

The client type determines which redirect URIs and grant flows you can configure. These pages manage client records on the server. The Vue app selects its own client through its environment configuration.

## Common customizations {#customizations}

`OpenIddictProConfigOptions` supports all five contributor maps for Applications (`ApplicationDto`) and Scopes (`ScopeDto`). Pass it to `createOpenIddictProRoutes(options)`.

| Public helper | Use |
| --- | --- |
| `defaultApplicationsTypeList` | Client-type choices |
| `defaultUriPattern` / `UrisValidator` | Compatible URI fields |
| `allowFlow` / `hashSetParser` | Flow-dependent fields and set-valued inputs |

See the examples for [table columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields). To replace the entire page, see [component replacement](/customization/replacement).
