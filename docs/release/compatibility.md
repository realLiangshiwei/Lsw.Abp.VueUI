# Versions and compatibility

These guides track the `main` branch. Check that your installed frontend packages and backend modules support the APIs used in each example.

## Frontend release versions

Keep the CLI and public `@lsw-abpvue/*` runtime packages on one release version. `latest` is the default stable registry tag; prerelease channels such as `alpha`, `beta` and `rc` must be selected explicitly. Tags can move, while an exact version and lockfile identify reproducible input.

```bash
npm view @lsw-abpvue/cli dist-tags
npm list @lsw-abpvue/core @lsw-abpvue/cli
```

Use these commands to inspect the current registry and installed tree when selecting a release. Use [release notes](./releases) to inspect the target changes and [upgrading](./upgrading) for the application workflow.

## Backend compatibility

`abpv doctor` recognizes ABP **10.7 and 11.0**. The open source BookStore test backend uses ABP **11.0.1** on **.NET 11**.

The commercial modules documented here target the ABP **10.7** contract. Test your actual module versions, endpoint configuration and enabled features before upgrading a production application.

Use the [module catalog](/modules/) to check backend modules and their dependencies. Verify the application service and HTTP API package references, settings, features and permissions. Pro modules call the endpoints of their commercial backend counterparts.

[CLI module selection](/cli/#module-selection) covers mutually exclusive UIs and shared dependencies. Account Pro registers public and administration pages separately. For manual setup, check whether you need [additional module translations](/modules/manual-integration#module-localization).

## Toolchain and platform scope

The CLI requires Node 20.12 or newer. The generated Vite 8 frontend requires Node `^20.19.0 || >=22.12.0`. Applications use Vue 3 and Vue Router 4; use the versions supplied by the chosen frontend release. Match the .NET SDK and official ABP tool to the backend solution. Use Node 24.15 or later in the 24.x series to run the repository test suite with jsdom. This repository locks TypeScript 6.0.3 and vue-tsc 3.4.1; TypeScript 7 is not supported by that toolchain.

| Capability | Scope |
| --- | --- |
| Browser application | Generated static SPA with runtime configuration. |
| SSR | Platform abstractions support server-safe access; no complete generated SSR application template. |
| PWA/offline | No preconfigured service-worker/offline template. |
| Theme | Basic Theme implements the shared contracts; another theme supplies its own controls and styles. |
| Local source | You maintain any source copied into your project across npm upgrades. |

## Verify a version combination

Run the installed CLI's `doctor`, types and build first. Then test sign-in/callback, refresh, current-user/tenant state, policy denial and affected module operations against your actual backend. Include one language switch and the relevant supplemental resources. Resolve warnings and review skipped checks, supplying the backend or token they need where applicable.

When reporting incompatibility, provide frontend/CLI versions, ABP and module versions, operation, first failed request and sanitized diagnostic output. Do not include tokens, cookies or production user data.
