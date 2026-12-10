# Account

## Purpose and screens {#screens}

Account provides login, registration, password recovery and My account for OSS ABP backends. My account contains personal-information and password tabs. In the default Code + PKCE flow, Login opens the authorization server; applications using local credential mode display the Vue login form.

<DocsImage src="/images/modules/account-profile.png" alt="My account personal information" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/account
```

`provideManageProfileTabs()` adds the two default profile tabs. Register the account config after OAuth so My account opens the local profile page.

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideAccountConfig } from '@lsw-abpvue/account/config';
import { provideManageProfileTabs } from '@lsw-abpvue/account';

const providers = [provideAccountConfig(), provideManageProfileTabs()];
const routes = [
  lazyRoutes('/account', () =>
    import('@lsw-abpvue/account').then(module => module.createAccountRoutes()),
  ),
];
```

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/account/login` | `Account.LoginComponent` | Login |
| `/account/register` | `Account.RegisterComponent` | Registration |
| `/account/forgot-password` | `Account.ForgotPasswordComponent` | Send reset link |
| `/account/reset-password` | `Account.ResetPasswordComponent` | Reset password from a link |
| `/account/manage` | `Account.ManageProfileComponent` | My account |
| Personal-information tab | `Account.PersonalSettingsComponent` | Profile fields |
| Password tab | `Account.ChangePasswordComponent` | Change local password |

## Permissions and configuration {#permissions-configuration}

Public pages follow the backend account settings. My account requires sign-in.

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Setting | `Abp.Account.EnableLocalLogin` | Show local login |
| Setting | `Abp.Account.IsSelfRegistrationEnabled` | Show self-registration |
| UI option | `appName` | Backend application name used in email links; default `Vue` |
| UI option | `redirectUrl` | Successful local-login destination; default `/` |
| UI option | `twoFactorService` | Optional delivery/verification adapter for backend login challenges |
| API address | `apis.AbpAccount.url` | Account API host; falls back to the default API |

## Common customizations {#customizations}

Use `createAccountRoutes(options)` with `editFormPropContributors` for `Account.PersonalSettingsComponent` and `ProfileDto` from `account-core/proxy`. Add an independent preference through `ManageProfileTabsService`; see [profile panels](/customization/profile-settings) for a complete example.

For commercial profile security, use [Account Pro](./account-pro).
