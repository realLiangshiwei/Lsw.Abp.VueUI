# GDPR Pro

## Purpose and screens {#screens}

GDPR provides a personal-data request page and a cookie-consent banner. The page shows request preparation/download state and supports the backend deletion request. It is opened from the signed-in user menu.

<DocsImage src="/images/modules/gdpr-request.png" alt="A personal-data export request being prepared" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/gdpr
```

```ts
import '@lsw-abpvue/gdpr/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideGdprConfig } from '@lsw-abpvue/gdpr/config';

const providers = [provideGdprConfig()];
const routes = [
  lazyRoutes('/gdpr', () =>
    import('@lsw-abpvue/gdpr').then(module => module.createGdprRoutes()),
  ),
];
```

Mount `AbpGdprCookieConsent` from `/config` in the application shell.

<<< ../examples/pro-gdpr-shell.vue

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/gdpr` | `Gdpr.GdprComponent` | Personal-data requests |
| Shell banner | `Gdpr.CookieConsentComponent` | Cookie consent |

## Permissions and configuration {#permissions-configuration}

The personal-data page requires a signed-in current user in the active tenant context. Request availability and download validity are returned by the GDPR service.

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| API address | `apis.Gdpr.url` | GDPR API host |
| UI option | `isEnabled` | Cookie banner enabled by default |
| UI option | `cookiePolicyUrl` / `privacyPolicyUrl` | Links displayed by the banner |
| UI option | `expireDate` | Consent expiry; defaults to six months after configuration |

Cookie options are applied by `provideGdprConfig(withCookieConsentOptions(...))`. An existing `.AspNet.Consent=true` cookie hides the banner.

```ts
import { provideGdprConfig, withCookieConsentOptions } from '@lsw-abpvue/gdpr/config';

const gdprConfig = provideGdprConfig(
  withCookieConsentOptions({
    cookiePolicyUrl: '/cookie-policy',
    privacyPolicyUrl: '/privacy-policy',
  }),
);
```

## Common customizations {#customizations}

`createGdprRoutes(options)` accepts toolbar contributions and columns with `GdprRequestDto`. The column map retains the API name `createFormPropContributors`. `GDPR_PAGE` supplies the personal-data commands to contributions. Use the component keys above to replace the page or banner.
