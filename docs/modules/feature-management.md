# Feature Management

## Purpose and screens {#screens}

Feature Management supplies the feature-value dialog used by tenants, editions and host settings. Backend definitions choose toggles, selection lists or text/number inputs. Turning a toggle on also turns on its toggle ancestors; turning it off turns off its toggle descendants.

<DocsImage src="/images/modules/tenant-features.png" alt="Feature values for a selected tenant" :width="1440" :height="1000" />

## Integration {#integration}

Install the package in the [shared host](./manual-integration), import `AbpFeatureManagement`, and bind visibility. The example edits the selected tenant.

```bash
pnpm add @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```vue
<AbpFeatureManagement v-model:visible="open" provider-name="T" :provider-key="tenant.id" />
```

For the host settings category, register `provideFeatureManagementConfig()` after `provideSettingManagementConfig()` and keep the settings route.

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| Tenant / edition dialog | `FeatureManagement.FeatureManagementComponent` | Opened by its module page |
| `/setting-management` | — | Contributed host-feature category |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpTenantManagement.Tenants.ManageFeatures` | OSS tenant features |
| `Saas.Tenants.ManageFeatures` | SaaS tenant features |
| `Saas.Editions.ManageFeatures` | Edition features |
| `FeatureManagement.ManageHostFeatures` | Host settings category |

| Scope | `providerName` | `providerKey` |
| --- | --- | --- |
| Tenant | `T` | Tenant ID |
| Edition | `E` | Edition ID |
| Host setting category | `T` | Omitted; current host context |

## Common customizations {#customizations}

Customize the calling page to choose the provider and title. Use the component key for a complete dialog replacement. The editor submits changed values and keeps input after validation errors. For current-session feature reads use [settings and features](/core/settings-features).
