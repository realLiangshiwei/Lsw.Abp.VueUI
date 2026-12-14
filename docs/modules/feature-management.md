# Feature Management

## Purpose and screens {#screens}

Use the Feature Management dialog to configure features for a tenant, an edition or the host. The backend defines which features use switches, dropdowns, text fields or number inputs.

<DocsImage src="/images/modules/tenant-features.png" alt="Feature values for a selected tenant" :width="1440" :height="1000" />

## Integration {#integration}

Install the dependencies in the [host application](./manual-integration), import `AbpFeatureManagement` and bind `v-model:visible` to control the dialog. This example edits features for the selected tenant.

```bash
pnpm add @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```vue
<AbpFeatureManagement v-model:visible="open" provider-name="T" :provider-key="tenant.id" />
```

To add a category to the host settings, keep the settings route and register `provideFeatureManagementConfig()` after `provideSettingManagementConfig()`.

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| Tenant / edition dialog | `FeatureManagement.FeatureManagementComponent` | Opened by its module page |
| `/setting-management` | — | Contributed host-feature category |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpTenantManagement.Tenants.ManageFeatures` | Tenant features in the open-source Tenant Management module |
| `Saas.Tenants.ManageFeatures` | SaaS tenant features |
| `Saas.Editions.ManageFeatures` | Edition features |
| `FeatureManagement.ManageHostFeatures` | Host settings category |

| Scope | `providerName` | `providerKey` |
| --- | --- | --- |
| Tenant | `T` | Tenant ID |
| Edition | `E` | Edition ID |
| Host setting category | `T` | Omitted; current host context |

Enabling a child switch enables its ancestors. Disabling a parent switch disables its descendants. The editor submits only changed values and keeps the input if validation fails.

## Common customizations {#customizations}

Set the provider and title on the page that opens the dialog. To replace the entire dialog, use its component key.

To read feature values for the current session, see [settings and features](/core/settings-features).
