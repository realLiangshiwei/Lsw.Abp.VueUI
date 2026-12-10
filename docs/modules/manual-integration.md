# Manual module integration

Use this page to add modules to an existing Vue/Vite host. Generated applications already contain the shared host and selected module registrations.

## Host packages

Start with a working Vue 3.5/Vite/TypeScript application, the Vue Vite plugin, an HTML `#app` element and a browser entry under `src/`. Use the tool versions in [environment requirements](/guide/prerequisites). Install the shared runtime packages, then the module-specific packages shown in its chapter.

```bash
pnpm add vue@3.5.41 vue-router@^4.5.0 bootstrap@^5.3.0 bootstrap-icons@^1.13.0 \
  @lsw-abpvue/utils @lsw-abpvue/core @lsw-abpvue/oauth \
  @lsw-abpvue/account-core @lsw-abpvue/components \
  @lsw-abpvue/theme-shared @lsw-abpvue/theme-basic
```

## Runtime environment

Create `public/dynamic-env.json` with the API/issuer addresses, seeded SPA client ID and scopes used by your backend. This example uses local BookStore addresses. Register its login, logout and renewal callback URIs on that backend client.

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

## Host and module registration

These three complete files assemble an Identity host. Save them together under `src/`, install [Identity](./identity), then use `pro-module-host.ts` as the HTML module entry or import it from an empty main.ts.

<<< ../examples/pro-module-app.vue

<<< ../examples/pro-module-registration.ts

<<< ../examples/pro-module-host.ts

In an existing ABP Vue app, merge the new module providers/routes into its current arrays. A module chapter's `providers` and `routes` replace the example Identity registration. Keep one registration for shared Setting Management. Account Pro, Identity Pro and SaaS use their own route factories while their OSS peers may remain installed as dependencies.

## Renewal page

The environment above points to a separate renewal page. Save this entry as `src/pro-silent-renew.ts` and the HTML as `silent-renew.html` beside index.html.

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

Merge both HTML inputs into the existing Vite configuration. This complete minimal configuration retains Vue support and uses port 4200.

<<< ../examples/pro-module-vite.config.ts

## Styles and shell components

| Integration | Action |
| --- | --- |
| Module CSS | Import each style.css shown in the module chapter |
| File resource permissions | Import File Management and Permission Management CSS |
| Settings contributions | Register Setting Management/config and its route, then the contributing module |
| Entity history | Mount the Audit Logging history host in the existing shell |
| GDPR consent | Mount AbpGdprCookieConsent in the existing shell |
| Account idle prompt | Account Pro admin config mounts it |

## Module text and customizations

Apply selected [module localization](./index#module-localization) for Chat, File Management and CMS Kit Pro. Put your custom labels in the backend application resource; examples using `::Key` resolve through its default resource. Pass the exported options object to the module's route factory.

Run the host's typecheck/build scripts, open the module URL, and verify the operations needed by your app. The module chapter lists its exact routes, keys and access conditions.
