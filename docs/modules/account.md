# Account

## Purpose and screens {#screens}

The Account module lets users sign in, register and recover a forgotten password. In **My account**, users can edit their profile and change their password.

<DocsImage src="/images/modules/account-profile.png" alt="My account personal information" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

```bash
pnpm add @lsw-abpvue/account
```

Register Account after OAuth so **My account** opens the Vue profile page. `provideManageProfileTabs()` adds the **Personal info** and **Change password** tabs.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| `/account/login` | `Account.LoginComponent` | Login |
| `/account/register` | `Account.RegisterComponent` | Registration |
| `/account/forgot-password` | `Account.ForgotPasswordComponent` | Send reset link |
| `/account/reset-password` | `Account.ResetPasswordComponent` | Reset password from a link |
| `/account/manage` | `Account.ManageProfileComponent` | My account |
| Personal-information tab | `Account.PersonalSettingsComponent` | Profile fields |
| Password tab | `Account.ChangePasswordComponent` | Change local password |

## Permissions and configuration {#permissions-configuration}

Backend account settings determine which public pages are available. **My account** requires sign-in.

The default authorization code flow with PKCE redirects users to the authorization server. In local credential mode, the application displays a Vue sign-in form.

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

For two-factor authentication or session management, see [Account Pro](./account-pro).
