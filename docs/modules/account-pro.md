# Account Pro

## Purpose and screens {#screens}

Account Pro adds two-factor authentication, linked accounts and session management. Users can review their security logs, and administrators can configure sign-in methods and security settings.

| Area | Available UI |
| --- | --- |
| Sign-in | Login, registration, recovery, email confirmation and login challenges |
| My account | Personal information, profile picture, password, authenticator, 2FA |
| Account workflows | Linked accounts, delegation, tenant membership, impersonation return |
| Personal history | My security logs and sessions |
| Administration | General, 2FA, CAPTCHA, external providers, idle sessions and supported passkey/email-login settings |

<DocsImage src="/images/modules/account-pro-settings.png" alt="Administrator Account Pro settings" :width="1440" :height="1000" />

## Integration {#integration}

Install these dependencies in the [host application](./manual-integration) and replace the open-source Account registration with Account Pro. The public pages and administrator settings share an npm package. Register them separately or together as shown below.

```bash
pnpm add @lsw-abpvue/account-pro \
  @lsw-abpvue/account \
  @lsw-abpvue/setting-management \
  qrcode@1.5.4
```

<<< ../examples/pro-account-registration.ts

| Use case | Registration |
| --- | --- |
| Public account only | `provideAccountProConfig(...)` + `createAccountProRoutes(...)` |
| Administrator settings only | `provideSettingManagementConfig()` + `provideAccountProAdminConfig()` + settings route |
| Both | Use the complete example above; reuse the existing settings registration |

The public configuration adds the Pro profile tabs. In the authorization code flow with PKCE, the authorization server handles sign-in. In local credential mode, Vue pages guide users through sign-in challenges.

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| `/account/login` | `Account.LoginComponent` | Login |
| `/account/register` | `Account.RegisterComponent` | Register |
| `/account/forgot-password` | `Account.ForgotPasswordComponent` | Recovery email |
| `/account/reset-password` | `Account.ResetPasswordComponent` | Password reset |
| `/account/email-confirmation` | `Account.EmailConfirmationComponent` | Email confirmation |
| `/account/send-security-code` | `Account.SendSecurityCode` | 2FA challenge |
| `/account/login-with-recovery-code` | `Account.LoginWithRecoveryCodeComponent` | Recovery code |
| `/account/change-password` | `Account.RefreshPasswordComponent` | Required password change |
| `/account/confirm-user` | `Account.ConfirmUser` | Account confirmation |
| `/account/link-logged` | `Account.LinkLogged` | Linked login continuation |
| `/account/manage` | `Account.ManageProfileComponent` | Profile tabs |
| `/account/security-logs` | `Account.MySecurityLogs` | Personal security logs |
| `/account/sessions` | `Account.Sessions` | Personal sessions |
| `/account/workflows` | — | Direct workflow route |
| `/account/invite` (alias `/account/invitation`) | — | Invitation route |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpAccount.SettingManagement` | Administrator account settings |

Users must sign in to view their profiles, logs and sessions. Tenants with `multiTenancy.userSharingStrategy === 1` cannot see the administrator account settings. The backend determines which CAPTCHA and external sign-in options a tenant can configure.

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `Identity.TwoFactor` | `Optional` enables eligible personal 2FA controls |
| Setting | `Abp.Identity.TwoFactor.Behaviour` | Must be `Optional` for the personal authenticator/2FA tabs |
| Setting | `Abp.Identity.TwoFactor.UsersCanChange` | Must be true, plus a profile that can enable 2FA |
| Setting | `Abp.Account.Idle.Enabled` / `Abp.Account.Idle.IdleTimeoutMinutes` / `Abp.Account.Idle.CountdownSeconds` | Idle prompt enabled state, timeout and countdown |
| API address | `apis.AbpAccountPublic.url` / `apis.AbpAccountAdmin.url` | Public and administrator API hosts |

### Startup options

| Option | Default / usage |
| --- | --- |
| `appName` | `Vue`; set to the backend AppUrlOptions application used for mail callbacks |
| `redirectUrl` | `/` for local login; an application returnUrl can take precedence |
| `hostOrigin` / `tenantOrigins` | Unset; host frontend origin and tenant-ID → origin mapping |
| `trustedOrigins` | Empty; exact origins permitted for linked-account handoff |
| `linkReturnPath` | `/account/workflows`; local return path |

## Common customizations {#customizations}

### Profile and log changes

| Target | Supported contributors |
| --- | --- |
| `Account.PersonalSettingsComponent` | Edit fields (`ProfileDto`) |
| `Account.MySecurityLogs` | Columns, row actions, toolbar (`IdentitySecurityLogDto`) |

Pass `AccountProConfigOptions` to `createAccountProRoutes(options)`. `personelInfoEntityPropContributors` is the supported legacy alias for personal edit fields. Compose additional profile tabs with `ManageProfileTabsService` and `AccountProProfileTabs`; the default password tab is hidden for external accounts.

### Linked-account origins

Replace the existing public config call with this provider. Substitute the tenant GUID, frontend origins and backend application name.

<<< ../examples/pro-account-origins.ts

### A custom local-login page

`AccountAuthFlowService` exposes `login`, `verify`, `recover`, `changePassword`, `clear` and the computed property `challenge`. The service keeps recognized challenges for ten minutes and clears them when the user or tenant changes.

The adapter below maps verification steps to existing pages. Call it in `setup` and navigate when a method returns a path. If the next step returns `undefined` without an active session, restart sign-in.

<<< ../examples/pro-account-challenges.ts
