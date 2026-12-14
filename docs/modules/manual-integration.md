# Manual module integration

This guide uses [Identity](./identity) to show how to add an ABP module to an existing Vue application. The CLI registers the modules you select when it generates the frontend. To add another module, start with [module registration](#registration).

## Host packages

Start with a working Vue 3.5/Vite/TypeScript application, the Vue Vite plugin, an HTML `#app` element and a browser entry under `src/`. Use the tool versions in [environment requirements](/guide/prerequisites). Install the shared runtime packages, then the module-specific packages shown in its chapter.

```bash
pnpm add vue@3.5.47 vue-router@^4.5.0 bootstrap@^5.3.0 bootstrap-icons@^1.13.0 \
  @lsw-abpvue/utils @lsw-abpvue/core @lsw-abpvue/oauth \
  @lsw-abpvue/account-core @lsw-abpvue/components \
  @lsw-abpvue/theme-shared @lsw-abpvue/theme-basic
```

## Runtime environment

Create `public/dynamic-env.json` with your API URL, authentication server URL (`issuer`), SPA client ID and scopes. The example uses local BookStore addresses. Register the login, logout and silent renewal callbacks for that client on the backend.

```json
{
  "apis": { "default": { "url": "https://localhost:44300" } },
  "application": { "name": "BookStore", "baseUrl": "http://localhost:4200" },
  "production": false,
  "oAuthConfig": {
    "issuer": "https://localhost:44300",
    "clientId": "BookStore_App",
    "responseType": "code",
    "scope": "openid profile offline_access BookStore",
    "redirectUri": "http://localhost:4200",
    "postLogoutRedirectUri": "http://localhost:4200",
    "silentRefreshRedirectUri": "http://localhost:4200/silent-renew.html"
  }
}
```

A separately hosted module uses its chapter's exact `apis` key. See [configuration](/guide/configuration) for environment loading and deployment addresses.

## Register a module {#registration}

In an existing ABP Vue application, install the dependencies listed in the module guide, then add its `providers` and `routes` to the corresponding arrays. Register Setting Management only once.

Register one UI per pair. You can keep any open-source packages that a Pro module requires as dependencies.

- Account or Account Pro
- Identity or Identity Pro
- Tenant Management or SaaS

### Add Identity to a plain Vue project

Install the [Identity dependencies](./identity#integration). Save the following files under `src/`. Load `pro-module-host.ts` from `index.html` or import it in an empty `main.ts`.

`src/pro-module-app.vue`

<<< ../examples/pro-module-app.vue

`src/pro-module-registration.ts`

<<< ../examples/pro-module-registration.ts

`src/pro-module-host.ts`

<<< ../examples/pro-module-host.ts

## Renewal page

The example configuration uses a separate page for silent renewal. Save the entry point as `src/pro-silent-renew.ts` and place `silent-renew.html` next to `index.html`.

<<< ../examples/pro-silent-renew.ts

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Renewing the session</title>
  </head>
  <body>
    <script type="module" src="/src/pro-silent-renew.ts"></script>
  </body>
</html>
```

Add both `index.html` and `silent-renew.html` as Vite build inputs. The example enables the Vue plugin and runs the development server on port 4200.

<<< ../examples/pro-module-vite.config.ts

## Styles and shell components

| Integration | Action |
| --- | --- |
| Module styles | Import the `style.css` files listed in each module guide |
    | File resource permissions | Import styles for both File Management and Permission Management |
    | Module settings | Register Setting Management and its routes before modules that add settings |
    | Entity history | Mount [`EntityHistoryHost`](./audit-logging#integration) from Audit Logging in the application shell |
    | Cookie consent | Mount [`AbpGdprCookieConsent`](./gdpr#integration) in the application shell |
    | Account idle prompt | Account Pro administration registers the prompt automatically |

## Module localization {#module-localization}

Most labels come from the module’s backend resources. Three UIs also need texts in the backend application’s default localization resource. The CLI merges texts for selected modules only and preserves existing values.

| Selected module | Additional application keys |
| --- | --- |
| Chat | `ChatUi:*` |
| File Management | `FileManagementUi:*` |
| CMS Kit Pro | `CmsKitProUi:*` |

If you used `new --no-backend` or `switch-ui --skip-backend-config` with one of these modules, finish the merge manually.

1. Open `.abpvue/backend-localization/` in the frontend project. Keep these files outside the browser’s public directory.
2. Merge each file’s `texts` into the matching backend resource, keeping existing translations. The files cover `en`, `zh-Hans`, `zh-Hant` and `ar`.
3. Restart the backend, reload the frontend and check the labels in the selected language.

## Customize and verify

Add your labels to the backend application’s default localization resource. The examples use `::Key` to look up translations in that resource. Pass your customization options to the module’s route factory.

Run the project’s type check and build. Open the routes listed in the module guide and try the actions with an account that has the required permissions.
