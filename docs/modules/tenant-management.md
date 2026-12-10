# Tenant Management

## Purpose and screens {#screens}

Tenant Management provides the OSS tenant list for host administrators. Operators can create a tenant, rename it, manage its feature values and open its connection-string dialog. The tenant picker used during login belongs to the application shell.

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/tenant-management \
  @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideTenantManagementConfig } from '@lsw-abpvue/tenant-management/config';

const providers = [provideTenantManagementConfig()];
const routes = [
  lazyRoutes('/tenant-management', () =>
    import('@lsw-abpvue/tenant-management').then(module => module.createTenantManagementRoutes()),
  ),
];
```

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/tenant-management/tenants` | `TenantManagement.TenantsComponent` | Tenant list and editor |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpTenantManagement.Tenants` | Open the list |
| `AbpTenantManagement.Tenants.Create` / `AbpTenantManagement.Tenants.Update` / `AbpTenantManagement.Tenants.Delete` | Tenant create/edit/delete |
| `AbpTenantManagement.Tenants.ManageFeatures` | Features dialog |
| `AbpTenantManagement.Tenants.ManageConnectionStrings` | Connection strings dialog |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| API address | `apis.AbpTenantManagement.url` | Tenant-management API host |

The feature dialog receives `providerName="T"` and the selected tenant ID. For editions, activation dates and additional operations, use [SaaS](./saas).

<DocsImage src="/images/modules/tenant-features.png" alt="The selected tenant’s feature dialog" :width="1440" :height="1000" />

## Common customizations {#customizations}

Pass `TenantManagementConfigOptions` to `createTenantManagementRoutes(options)`. The five contributor maps target `TenantManagement.TenantsComponent` with `TenantDto`. Backend object extensions use the `TenantManagement.Tenant` entity metadata.

Pass options to the module route factory. [Columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields) explain contributor syntax. Whole-page changes use [component replacement](/customization/replacement).
