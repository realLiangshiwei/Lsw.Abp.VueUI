# SaaS

## Purpose and screens {#screens}

SaaS provides commercial tenant and edition management. The tenant editor includes edition assignment, administrator credentials and activation; row actions open feature, connection-string, invitation, password and impersonation dialogs. Use it instead of OSS Tenant Management.

| UI | Fields / operations |
| --- | --- |
| New tenant | Name, edition, admin email/password; Active by default; limited activation requires an end date |
| Edit tenant | Name, edition and activation; password uses its separate action |
| Editions | Create/edit/delete, plans, features and moving tenants to another edition |
| Settings | SaaS category in host settings |

<DocsImage src="/images/modules/saas-tenants.png" alt="Tenant administration in SaaS" :width="1440" :height="1000" />

### Edition features

Open an edition row’s Features action to edit its feature values.

<DocsImage src="/images/modules/saas-edition-features.png" alt="Feature values for a selected edition" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/saas \
  @lsw-abpvue/audit-logging \
  @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```ts
import '@lsw-abpvue/saas/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { provideSaasConfig } from '@lsw-abpvue/saas/config';

const providers = [provideSettingManagementConfig(), provideSaasConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
  lazyRoutes('/saas', () =>
    import('@lsw-abpvue/saas').then(module => module.createSaasRoutes()),
  ),
];
```

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/saas/tenants` | `Saas.TenantsComponent` | Tenants |
| `/saas/editions` | `Saas.EditionsComponent` | Editions |
| Connection-string dialog | `Saas.ConnectionStringsComponent` | Tenant connection values |
| Tenant password dialog | `Saas.SetTenantPasswordComponent` | Set password |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `Saas.Tenants` / `Saas.Editions` | Open lists; Create, Update, Delete suffixes for CRUD |
| `Saas.Tenants.ManageFeatures` / `Saas.Editions.ManageFeatures` | Tenant / edition feature dialog |
| `Saas.Tenants.ManageConnectionStrings` | Connection-string editor and supported migration action |
| `Saas.Tenants.Create` | Tenant invitation action |
| `Saas.Tenants.SetPassword` | Password action |
| `Saas.Tenants.Impersonation` | Login as tenant |
| `Saas.SettingManagement` | Host SaaS settings |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Setting | `Volo.Saas.EnableTenantBasedConnectionStringManagement` | Show tenant connection-string management |
| UI option | `oAuthConfig.impersonation.tenantImpersonation` | Set true to use tenant impersonation; target must be active and caller in host context |
| API address | `apis.SaasHost.url` | SaaS host API |

| Feature dialog scope | `providerName` | `providerKey` |
| --- | --- | --- |
| Tenant | `T` | Tenant ID |
| Edition | `E` | Edition ID |

The connection dialog reads its available database names from the server. Apply Database Migrations is available for a tenant with a default connection string and the management policy. Entity-history actions use [Audit Logging](./audit-logging#integration).

## Common customizations {#customizations}

`SaasConfigOptions` supports the five contributor maps for Tenants and Editions, plus `tenantFormValidators` and `tenantFormAsyncValidators`. Page commands are available through `SAAS_TENANTS_PAGE` and `SAAS_EDITIONS_PAGE`.

### Rename a tenant action

Define `InviteTenantAdministrator` in the default application resource and pass `tenantActionOptions` to `createSaasRoutes(...)`. The example retains the existing invitation dialog.

<<< ../examples/pro-saas-tenant-actions.ts

### Add tenant validation

Add `ReservedTenantPrefix` to the default application resource. The validator receives `AbpFormGroup` and returns localized member errors or null. Call the factory with `key => localization.t(key)` and merge the resulting options into the same route registration.

<<< ../examples/pro-tenant-validation.ts

Dashboard components include `AbpLatestTenantsWidget` and `AbpEditionsUsageWidget`. `SaasEvents.TenantsChanged` / `SaasEvents.EditionsChanged` from `/config` notify views after confirmed changes. Use [application events](/core/event-bus) to refresh other views.
