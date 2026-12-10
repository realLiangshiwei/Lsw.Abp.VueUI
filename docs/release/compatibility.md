# Versions and compatibility

This documentation follows `main`. It describes the source on that branch, rather than a frozen manual for every published package. Before applying a configuration or copying an API, compare your installed package release and backend module version with the documented capability.

## Frontend release versions

Keep the CLI and public `@lsw-abpvue/*` runtime packages on one release version. `latest` is the default stable registry tag; prerelease channels such as `alpha`, `beta` and `rc` must be selected explicitly. Tags can move, while an exact version and lockfile identify reproducible input.

```bash
npm view @lsw-abpvue/cli dist-tags
npm list @lsw-abpvue/core @lsw-abpvue/cli
```

Use these commands to inspect the current registry and installed tree when selecting a release. Use [release notes](./releases) to inspect the target changes and [upgrading](./upgrading) for the application workflow.

## Backend compatibility

The current CLI diagnostic list recognizes ABP **10.5, 10.6 and 10.7**. The commercial module integration documented here targets the ABP 10.7 contract; test your actual module version, endpoint configuration and enabled features before upgrading a production application.

Vue uses the framework endpoints and the business endpoints of installed backend modules. Install the corresponding backend module and its prerequisites before integrating its Vue UI. PRO adapters use the commercial module’s existing endpoints.

| Relationship | Requirement |
| --- | --- |
| Account and Account Pro | Register one public account route/provider choice. |
| Identity and Identity Pro | Register one identity UI choice. |
| Tenant Management and SaaS | Register one tenant-administration choice. |
| Optional modules | Their backend application/HTTP references, settings/features and policies must be available. |
| Supplemental localization | Only selected Chat, File Management and CMS Kit Pro need the template's extra application texts. |

See the [module catalog](/modules/) for all 17 families and [CLI selection](/cli/#module-selection) for template blocks, shared dependencies and manual localization output. Public/admin Account Pro is one family with two registration blocks; supporting package dependencies do not imply duplicate administration menus.

## Toolchain and platform scope

The CLI itself requires Node 20 or newer; the generated Vite 8 frontend requires Node `^20.19.0 || >=22.12.0`. Applications use Vue 3 and Vue Router 4; use the versions supplied by the chosen frontend release. Match the .NET SDK and official ABP tool to the backend solution. This repository locks TypeScript 6.0.3 and vue-tsc 3.3.9; TypeScript 7 is not supported by that toolchain.

| Capability | Scope |
| --- | --- |
| Browser application | Generated static SPA with runtime configuration. |
| SSR | Platform abstractions support server-safe access; no complete generated SSR application template. |
| PWA/offline | No preconfigured service-worker/offline template. |
| Theme | Basic Theme implements the shared contracts; another theme supplies its own controls and styles. |
| Local source | Copied implementation remains application-owned across npm updates. |

## Verify a version combination

Run the installed CLI's `doctor`, types and build first. Then test sign-in/callback, refresh, current-user/tenant state, policy denial and affected module operations against your actual backend. Include one language switch and the relevant supplemental resources. Resolve warnings and review skipped checks, supplying the backend or token they need where applicable.

When reporting incompatibility, provide frontend/CLI versions, ABP and module versions, operation, first failed request and sanitized diagnostic output. Do not include tokens, cookies or production user data.
