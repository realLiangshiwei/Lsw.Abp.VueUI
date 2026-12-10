# Setting Management

## Purpose and screens {#screens}

Setting Management organizes administration settings as categories. Its default UI provides Emailing, Account and Time Zone; installed modules can add categories such as Chat, SaaS and CMS Pro. Settings categories are cached when switching between them.

| Category | UI |
| --- | --- |
| Emailing | SMTP values, test email |
| Account | OSS local-login/self-registration values; commercial editor through Account Pro |
| Time Zone | Timezone selection for UTC-clock backends |

<DocsImage src="/images/modules/settings-email.png" alt="Email settings in Setting Management" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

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

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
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

The OSS account category is read-only. Add [Account Pro administrator config](./account-pro#integration) after Setting Management for its editor.

## Common customizations {#customizations}

Add categories through `SettingTabsService` from `/config`. `name` identifies the category; `order`, `parentName`, `requiredPolicy` and `visible` control its placement and availability.

A custom panel can register `useSettingDraft(() => form.dirty)` and `useSettingTabRefresh(...)`. The latter skips initial activation, so keep the initial read. See [settings panels](/customization/profile-settings) for the complete Printing panel and registration.
