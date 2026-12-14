# GDPR Pro

## Purpose and screens {#screens}

Signed-in users can open the personal data page from the user menu to request an export, check its progress, download the file or request deletion. The GDPR module also provides a cookie consent banner.

<DocsImage src="/images/modules/gdpr-request.png" alt="A personal-data export request being prepared" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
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

Use `createGdprRoutes(options)` to customize the toolbar and columns for `GdprRequestDto`. The API calls the column map `createFormPropContributors`. Contributors can access personal data actions through `GDPR_PAGE`. Use the component keys above to replace the page or banner.
