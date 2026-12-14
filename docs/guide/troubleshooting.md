# Troubleshooting

Start with the first failed request or command phase. A blank screen, missing menu and rejected save can have different causes even when they happen after the same sign-in. Preserve the error/status, URL and relevant configuration before changing several values at once.

## Read diagnostics in context

From the frontend directory:

```bash
pnpm abpv doctor
pnpm abpv doctor --offline
pnpm abpv doctor --token "$ACCESS_TOKEN"
```

`--offline` checks what can be inspected locally. A token completes authenticated metadata where supported. For skipped checks or an anonymous empty policy set, supply an appropriate token and inspect the signed-in application configuration. Do not paste tokens into an issue or commit them to a metadata fixture.

| Diagnostic area | Follow-up |
| --- | --- |
| Environment | Confirm the selected Node, package manager, .NET SDK and official ABP tool can run. |
| Runtime configuration | Inspect the actual `dynamic-env.json` response; JSON must not be replaced with SPA HTML. |
| Backend reachability/certificate | Open API and issuer URLs directly; distinguish a server error from a trust error. |
| CORS | Check the responding API/auth host, exact browser origin and preflight response. |
| Client/redirect | Compare frontend client/issuer/callback settings with the persisted OpenIddict client. |
| Versions | Inspect installed frontend and actual backend/module versions. |
| Outdated API proxies | Review differences between the installed proxies and those regenerated in memory with the saved options. |
| Object-extension coverage | Inspect the named unsupported property, type and UI configuration. |
| Local package source | After an npm update, aliases may still point to the [source copied into the project](./source-code). |

[CLI diagnostics](/cli/#doctor) explains the command boundary. Browser callbacks, database seeding and production deployment still need their own verification.

## The application does not start

| Symptom | Check and repair |
| --- | --- |
| Frontend cannot load configuration | Backend URL, running host, certificate trust and network response body. |
| Server reports missing Libs | Run `abp install-libs` in the backend solution and restart the host. |
| DbMigrator ignores expected settings | Run it inside its project directory; inspect environment/connection string. |
| SDK/tool cannot launch | Inspect `dotnet --info` and selected PATH; install the runtime/SDK required by that tool. |
| API requests return index.html | Correct server routing; only SPA routes should fall back to HTML. |
| Injection fails despite a matching token name | Inspect duplicate package instances and local-source aliases; use shared peer dependencies. |

Locate the failing initializer and resolve its request or configuration error before mounting the page. See [startup](/development/startup).

## Login or logout fails

Identify the failing stage: discovery, authorization redirect, login UI, callback, token exchange, configuration reload or logout return. API base URL and authorization issuer can be different hosts. Confirm `clientId`, scope, response type and the exact redirect/post-logout URLs.

A configuration file change does not necessarily update the client stored in the database. Re-run DbMigrator for seeded client changes and inspect the actual client record when diagnosing a callback rejection. CORS uses an origin without a URL path; redirect registration uses the full URL, including a deployment subpath.

`--insecure` affects only CLI requests. Trust the development certificate in the browser and compare its callback URL with the registered client URL. For local account UI or Account Pro, check its provider/flow mode and backend settings rather than combining two public account route sets. See [authentication](/guide/authentication).

## Menus, features or text are missing

After authentication or tenant changes, inspect the freshly loaded application configuration: current user, tenant, granted policies, feature values and localization resources. Menu filtering and route authorization are separate. Check the module’s provider, lazy route, hosts and styles alongside its installed package.

Check the backend references against the [module catalog](/modules/). If menu items appear twice, check whether the open-source and Pro UIs are both registered for the same feature. See [module registration](/modules/manual-integration#registration).

If a label displays a resource key, check the resource name, key and active culture in the backend response. If you generated only the frontend or skipped backend configuration, check whether you need to [merge module translations manually](/modules/manual-integration#module-localization).

## A list, form or extension behaves incorrectly

For a stale list, check query parameters, cancellation and user/tenant context before blaming table rendering. For a rejected save, inspect the backend validation/conflict response and preserve form input. For an extension property, check its DTO/mapping and read the value back after saving.

For duplicate columns/actions, check repeated registration and contributor lifetime. Confirm the actual module supports that contributor map and component key. Derived columns need an explicit decision about server sorting. For a replaced page, ensure required command/record context and hosts still exist. [Extension behavior](/customization/extension-behavior) and [forms](/utilities/forms) explain the complete contracts.

Missing layout styles often show as stacked trees/panels despite correctly loaded data. Import the module’s published layout stylesheet alongside the theme styles as shown in its guide.

## Prepare a useful issue

Include the operation and expected/actual behavior, installed CLI/runtime versions, ABP/module versions, sanitized doctor output and the first failed request's status/error shape. For a generator issue, include the command, recorded options and a minimal sanitized metadata example. Distinguish real-backend results from local demonstration data. Exclude passwords, bearer tokens, cookies and production records.
