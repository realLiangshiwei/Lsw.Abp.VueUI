# Setting Management

## Purpose and screens {#screens}

Administrators can configure email, review account settings and select a time zone on the Settings page. Modules such as Chat, SaaS and CMS Kit Pro can add their own categories.

| Category | UI |
| --- | --- |
| Emailing | SMTP values, test email |
| Account | Review local sign-in and self-registration settings, or edit them with Account Pro |
| Time Zone | Timezone selection for UTC-clock backends |

<DocsImage src="/images/modules/settings-email.png" alt="Email settings in Setting Management" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

```bash
pnpm add @lsw-abpvue/setting-management
```

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';

const providers = [provideSettingManagementConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
];
```

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| `/setting-management` | `SettingManagement.SettingManagementComponent` | Category tree and active panel |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `SettingManagement.Emailing` | Email category |
| `SettingManagement.Emailing.Test` | Send test email |
| `SettingManagement.TimeZone` | Timezone category |
| `AbpAccount.SettingManagement` | Writable commercial account settings |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `SettingManagement.Enable` | Settings menu requires true and at least one visible category; absent is false |
| Feature | `SettingManagement.AllowChangingEmailSettings` | Tenant email editing requires true; host is exempt |
| Backend clock | `clock.kind` | Timezone category is shown for `Utc` |

The open-source Account settings are read-only. To edit them, register the [Account Pro administrator configuration](./account-pro#integration) after Setting Management.

## Common customizations {#customizations}

Add categories through `SettingTabsService` from `/config`. `name` identifies the category; `order`, `parentName`, `requiredPolicy` and `visible` control its placement and availability.

The page keeps panels open when you switch categories. A custom panel can register `useSettingDraft(() => form.dirty)` and `useSettingTabRefresh(...)`. The refresh hook skips the first activation, so the panel must still load its initial data. See [settings panels](/customization/profile-settings) for the complete Printing example and registration.
