# Environment configuration and options

The environment describes the host deployment: backend addresses, application identity and authentication configuration. It is distinct from the backend's session-specific application configuration. Resolve it before creating the app, then pass it to `provideAbpCore(withOptions({ environment }))`.

## Runtime configuration model

A generated application separates `src/env.ts` defaults, build-time `VITE_*` values and the deployed `public/dynamic-env.json`. The runtime file lets one build run in several environments. Its contents are delivered to the browser and must contain only public client configuration.

```json
{
  "apis": {
    "default": { "url": "https://api.example.com" },
    "FileManagement": { "url": "https://files.example.com" }
  },
  "application": { "name": "BookStore", "baseUrl": "https://app.example.com" },
  "production": true,
  "oAuthConfig": {
    "issuer": "https://auth.example.com",
    "clientId": "BookStore_App",
    "responseType": "code",
    "scope": "offline_access BookStore",
    "redirectUri": "https://app.example.com",
    "postLogoutRedirectUri": "https://app.example.com",
    "silentRefreshRedirectUri": "https://app.example.com/silent-renew.html"
  }
}
```

API URL and issuer are deliberately separate. A single host may serve both, while a tiered solution uses different API and identity-server addresses. `application.baseUrl` describes the frontend, not either backend.

## Loading and merge order

The loader deep-merges, from lowest to highest priority: framework defaults, `defaults`, recognized environment variables, and one valid deployed response. It tries `/dynamic-env.json` first and `/getEnvConfig` only when the first is unavailable/invalid; it does not merge both remote responses.

```ts
import { loadRuntimeConfig } from '@lsw-abpvue/core';

const environment = await loadRuntimeConfig({
  url: '/dynamic-env.json',
  fallbackUrl: '/getEnvConfig',
  defaults: {
    application: { name: 'BookStore' },
    production: false,
    apis: { default: { url: 'https://localhost:44300' } },
  },
});
```

Only `VITE_API_URL`, `VITE_AUTH_URL` and `VITE_APP_URL` are mapped by this loader. They fill default API URL, issuer and frontend baseUrl respectively; they do not synthesize every callback URL. A non-object response, failed JSON parse or non-success status causes that source to be ignored. An SPA fallback returning index.html with status 200 is therefore not a valid configuration file.

## Addresses and named APIs

| Field | Consumer |
| --- | --- |
| `apis.default.url` | Requests without a matching named API |
| `apis.<name>.url` | Proxies/RestConfig selecting that remote service |
| `application.name` | Application branding and default document-title suffix |
| `application.baseUrl` | Frontend location and URL tenant-resolution template |
| `oAuthConfig.issuer` | Browser identity-server navigation and protocol configuration |
| `redirectUri` / `postLogoutRedirectUri` | Registered SPA login/logout destinations |
| `silentRefreshRedirectUri` | Static silent-renew callback URL |

Names are exact keys, such as `FileManagement`; package names and URL prefixes are not automatically API names. `EnvironmentService.getApiUrl(name)` falls back to the default URL when that name is absent. Check the proxy's remote service name when an isolated module unexpectedly calls the main host.

## Core options and their defaults

| `withOptions` option | Default | Purpose |
| --- | --- | --- |
| `skipGetAppConfiguration` | false | Host owns bootstrap configuration loading |
| `skipInitAuthService` | false | Host owns authentication initialization |
| `sendNullsAsQueryParam` | false | Serialize explicit null query values as `null` |
| `tenantKey` | `__tenant` | Tenant transport/query key |
| `othersGroup` | `AbpUi::OthersGroup` | Default navigation group label |
| `disableProjectNameInTitle` | false | Omit application suffix on titled routes |
| `uiLocalization` | absent | Optional culture JSON files and base path |

Options affect framework behavior; arbitrary extra environment properties are host-owned data. `uiLocalization` concerns localization input, not enabled backend languages. Skip options require a replacement initialization flow and should not be used merely to hide connection failures.

## Development proxies and production

The generated Vite host rewrites the default API to a same-origin development path and proxies protocol back-channel endpoints. The original issuer still determines browser login/logout navigation. Named APIs preserve their explicit addresses. These transformations live in the generated development adapter and do not run in production.

`metadataUrl` and `metadataSeed` can override discovery/back-channel endpoints without changing the issuer's redirect identity. Use the generated adapter instead of indiscriminately replacing issuer with localhost. In production configure browser-reachable HTTPS endpoints, CORS, callbacks, SPA routing and the runtime JSON content type together; see [deployment](/development/deployment).

## Read and replace the effective environment

EnvironmentService.getEnvironment returns the current environment and getEnvironment$ returns a computed reference. setState replaces it; requests resolve API addresses when sent. Consumers that already captured options or protocol clients keep those instances.

loadRuntimeConfig accepts url, fallbackUrl, defaults, fetch and env. Use fetch for a controlled transport and extend the host loader for additional configuration sources.

## Changing ports and tenant addresses

A frontend port/base-path change affects runtime application URL, explicit OAuth callbacks, server CORS and seeded client registration. The initial CLI `--port` keeps generated values together; editing only Vite's port later cannot update the backend database.

Domain tenancy uses `{0}` templates in selected environment fields. The resolver rewrites API fields, application baseUrl, issuer and redirectUri; arbitrary URLs and post-logout URI are not universally rewritten. Configure and inspect those addresses explicitly. [Multi-tenancy](/core/multi-tenancy) explains the resolution sequence.

## Inspect the merged environment

Inspect the deployed JSON and EnvironmentService value to see the final merged configuration. [Deployment](/development/deployment) covers cache/base-path setup and [application state](/concepts/state) covers backend session values.
