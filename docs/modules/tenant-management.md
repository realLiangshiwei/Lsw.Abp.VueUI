# Tenant Management

## Purpose and screens {#screens}

Host administrators can create and rename tenants, set feature values and manage database connection strings for each tenant.

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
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

The feature dialog takes `providerName="T"` and the selected tenant ID. The application shell provides the tenant picker for sign-in. For editions, activation dates and additional actions, see [SaaS](./saas).

<DocsImage src="/images/modules/tenant-features.png" alt="The selected tenant’s feature dialog" :width="1440" :height="1000" />

## Common customizations {#customizations}

Pass `TenantManagementConfigOptions` to `createTenantManagementRoutes(options)`. The five contributor maps target `TenantManagement.TenantsComponent` with `TenantDto`. Backend object extensions use the `TenantManagement.Tenant` entity metadata.

See the examples for [table columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields). To replace the entire page, see [component replacement](/customization/replacement).
