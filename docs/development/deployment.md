# Deploying an application

The generated frontend is a static SPA. Its API and authorization server have independent deployments and public addresses. A release is ready only when the static artifact, runtime configuration, route base and authentication registrations agree.

## Define the deployment contract

Choose the frontend URL and optional subpath before building. Record the public API URL, authorization issuer, SPA client id and API scopes seeded by the backend. The issuer must match the authorization server’s public discovery configuration; an internal service address is not automatically the browser’s issuer.

The browser application has no client secret. Runtime JSON is public and must contain addresses/options rather than private credentials. The development Vite proxy and its environment rewriting are not a production reverse proxy.

## Build and promote an artifact

Run from the frontend with its committed lockfile:

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm build
```

Deploy the contents of dist to a static host. Build-time VITE values are compiled inputs; deployed dynamic-env.json can override the supported environment fields at startup. Supply environment-specific runtime JSON while promoting the same compatible artifact between environments. Changing JSON does not rewrite the already compiled asset base.

## Configure a root-path deployment

For https://app.example.com, place dynamic-env.json next to index.html:

```json
{
  "production": true,
  "application": { "name": "BookStore", "baseUrl": "https://app.example.com" },
  "apis": { "default": { "url": "https://api.example.com" } },
  "oAuthConfig": {
    "issuer": "https://auth.example.com",
    "clientId": "BookStore_App",
    "scope": "offline_access BookStore",
    "responseType": "code",
    "redirectUri": "https://app.example.com",
    "postLogoutRedirectUri": "https://app.example.com",
    "silentRefreshRedirectUri": "https://app.example.com/silent-renew.html"
  }
}
```

Use the actual seeded client id and API scope. Startup first tries deployed JSON and its configured fallback before retaining built-in/environment defaults. A missing or invalid runtime file can therefore leave old fallback addresses in use rather than stopping startup. Verify its JSON response and actual API/discovery requests explicitly.

This complete nginx example assumes HTTPS is terminated by an ingress and the static service listens on 8080:

<<< ../examples/deployment/root.nginx

Adjust the host, document root and MIME include for your installation. If nginx terminates HTTPS itself, configure its TLS listener/certificate separately. Business routes fall back to index.html; missing assets and JSON return 404 rather than SPA HTML. That distinction is essential for both module loading and runtime configuration parsing.

## Align a subpath across the frontend

For https://app.example.com/portal/, keep the generated Vite plugins and set base to /portal/. Replace the existing runtime-config call and router provider with matching BASE_URL usage:

```ts
import { loadRuntimeConfig } from '@lsw-abpvue/core';
import { provideAbpRouter, withRouterHistory } from '@lsw-abpvue/core/router';
import { createWebHistory } from 'vue-router';

const environment = await loadRuntimeConfig({
  url: `${import.meta.env.BASE_URL}dynamic-env.json`,
  defaults: defaultEnvironment,
});
const router = provideAbpRouter(routes, withRouterHistory(createWebHistory(import.meta.env.BASE_URL)));
```

Keep the existing defaultEnvironment/routes imports, pass environment to Core and retain the development-only transformation for local use if needed. This is a replacement of one router registration, not a second router. If the deployment uses a custom fallbackUrl, align that endpoint deliberately as well.

Use the complete public frontend base in runtime JSON:

```json
{
  "production": true,
  "application": { "name": "BookStore", "baseUrl": "https://app.example.com/portal/" },
  "apis": { "default": { "url": "https://api.example.com" } },
  "oAuthConfig": {
    "issuer": "https://auth.example.com",
    "clientId": "BookStore_App",
    "scope": "offline_access BookStore",
    "responseType": "code",
    "redirectUri": "https://app.example.com/portal/",
    "postLogoutRedirectUri": "https://app.example.com/portal/",
    "silentRefreshRedirectUri": "https://app.example.com/portal/silent-renew.html"
  }
}
```

Copy the built contents to /srv/www/portal/ for this configuration:

<<< ../examples/deployment/subpath.nginx

The filesystem and URL now share the portal directory. Brand images, links to public files and any configured silent-renew document must use the deployed subpath too. A callback or runtime file must not fall through another application’s SPA rule.

## Synchronize API and authentication settings

CORS accepts the frontend origin, for example https://app.example.com, without /portal/. Login/logout redirects are full URLs and include the intended path and trailing slash. Register those exact URLs for the actual OpenIddict client. After changing RootUrl or RedirectAllowedUrls, inspect the seeded client redirect records as well.

Run the solution’s DbMigrator after changing seeded URLs, following its normal operational process. With a separate authorization server, align that host as well as the API. My account may use a local Account provider or an authorization-server destination; check it independently of login/logout.

## Set a cache policy compatible with releases

Runtime JSON should not be retained as an immutable asset. HTML should revalidate, while fingerprinted Vite assets can be cached for a long lifetime. The nginx examples use no-store for dynamic-env.json, no-cache for index.html and immutable caching for assets.

Keep CDN/reverse-proxy policies consistent with those responses. Publish new assets before exposing an index that references them, and retain old hashed assets while old HTML may still be active. If loading fails before application initialization, check for stale HTML referencing missing hashed assets.

## Verify each deployed boundary

| Request or action | Evidence |
| --- | --- |
| Direct business route and refresh | SPA loads with the correct asset base |
| Runtime JSON | JSON with deployed addresses, never index.html |
| Missing asset | 404 with no HTML fallback |
| Authorization discovery | Public issuer agrees with configuration |
| Sign in and logout | Exact registered return URLs are used |
| Session refresh / My account | Intended account flow and policies are restored |
| Filter, save and fresh GET | API validation and persistence remain compatible |

Inspect browser requests and backend responses at the failing stage, checking API address, issuer and base path one at a time.

## Roll back a compatible release

Retain a known-good artifact and the runtime configuration used with it. Restore a compatible set of HTML, assets, runtime values and backend contracts together. A JSON-only rollback cannot repair a DTO incompatible with the deployed API, and a static frontend rollback does not undo database migrations.

Choose database rollback/migration policy as part of backend operations, and prefer backward-compatible contract changes during promotion. Re-run the boundary checks after rollback. See [configuration](/guide/configuration), [authentication](/guide/authentication), [testing](/development/testing) and [troubleshooting](/guide/troubleshooting).

## Silent renewal file and client registration

Override silentRefreshRedirectUri explicitly so the runtime deep merge cannot retain a generated localhost address. Publish silent-renew.html as a real static HTML file and register its complete callback URL on the authorization client. This request must not return the SPA index. Check the deployed subpath and test silent renewal after signing in.
