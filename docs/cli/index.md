# CLI

The `@lsw-abpvue/cli` package provides the equivalent `abpv` and `abpvue` executables. It creates Vue applications, integrates them with ABP solutions, generates business proxies and pages, and helps maintain the frontend. This article contains the complete command guide; use the page outline to jump to a command.

`abp` is the **official ABP CLI**. `abpv new` delegates backend creation to it, then prepares Vue. Installing this CLI does not install a .NET SDK, grant a commercial backend license, or install backend modules.

## Install and choose a version {#installation}

```bash
npm install -g @lsw-abpvue/cli
abpv --help
npx @lsw-abpvue/cli --help
```

The CLI requires Node 20.12 or newer. The generated Vite 8 frontend requires Node `^20.19.0 || >=22.12.0`. For backend generation, also install the target .NET SDK and official ABP CLI. See [environment requirements](/guide/prerequisites). Use an explicit published version or tag when reproducibility matters; registry tags can move. The generated frontend includes its own CLI dependency:

```bash
cd vue
pnpm abpv --help
pnpm abpv proxy --help
```

Use the project's version for maintenance so generator output matches its runtime packages. The examples below use `abpv`; `pnpm abpv` invokes the same command locally.

| Task | Command |
| --- | --- |
| Create backend and frontend | [new](#new) |
| Add Vue to an existing solution | [switch-ui](#switch-ui) |
| Generate or refresh business API clients | [proxy](#proxy) |
| Generate an application CRUD page | [generate](#generate) |
| Copy installed package source into the application | [add-package / eject](#add-package) |
| Create a reusable module UI package | [create-lib](#create-lib) |
| Diagnose environment and integration | [doctor](#doctor) |
| Update frontend package versions | [update](#update) |

## Create an application: new {#new}

```bash
abpv new Acme.BookStore -d mongodb
abpv new Acme.BookStore --sample-crud
abpv new Acme.BookStore -o ./projects/bookstore --port 5173
abpv new Acme.Frontend --no-backend --backend https://localhost:44305
```

With a backend, the output is `<project>/aspnet-core/` and `<project>/vue/`. The official generator receives `-t app -u no-ui` by default. Use `-t` for another backend template; database/auth-server options remain official ABP options. This CLI's `--template` selects the frontend template directory. `-uost` explicitly requests the open-source template. Without it, the official tool's login/license state determines the backend template. Vue reads the **generated backend references**, rather than guessing the edition from the login state.

| Option | Default and behavior |
| --- | --- |
| `-o`, `--output-folder <path>` | Whole project destination; defaults to the solution name. Accepts a separate value or `=value`. |
| `--dir <path>` | Frontend directory relative to the project root; `vue`. Must stay inside the project and outside the backend. |
| `--port <n>` | Frontend development port; `4200`. Decimal integer from 1 through 65535. |
| `--backend <url>` | Overrides the detected backend URL; also used with `--no-backend`. |
| `--no-backend` | Writes frontend directly into the project destination, without an `aspnet-core/` or `vue/` wrapper; `--dir` is unused. |
| `--modules <list>` | Comma-separated UI selection; see [module selection](#module-selection). |
| `--sample-crud` | Adds the ABP Books backend sample and Vue page. With `--no-backend`, only the page is generated; the existing backend needs the Books API. |
| `--template <dir>` | Uses a custom frontend template directory. |
| `--package-manager <name>` | `pnpm` (default), `npm` or `yarn`. |
| `--skip-install` | Leaves dependency installation to you. |
| `--skip-proxy` | Leaves application proxy generation to you. |
| `--with-source-code <list>` | Releases the named installed packages' source after installation. |
| `--dry-run` | Previews frontend output; does not invoke the official backend generator or install dependencies. |

`-csf` / `--create-solution-folder` is consumed to avoid an extra nested project directory. Other backend options are forwarded as typed. `-u` / `--ui-framework` is rejected because Vue supplies the UI. Missing own-option values and invalid ports are errors; values containing `=` are preserved.

A dry run cannot inspect a backend that has not been generated. Without explicit `--modules`, its module preview uses frontend-only defaults; actual creation selects from the resulting backend. Existing backend/frontend destinations are protected from overwrite. A successful frontend write does not initialize the database: follow [create a solution](/guide/new-solution) to install backend web libraries, run DbMigrator and start the hosts.

When `--with-source-code` is combined with `--skip-install`, source release is deferred because installed package archives are needed. Follow the emitted command after installing.

## Integrate an existing solution: switch-ui {#switch-ui}

Run from the solution root, backend, existing frontend or a descendant directory:

```bash
abpv switch-ui --dry-run
abpv switch-ui --mode keep --port 5173
abpv switch-ui --solution ./Acme.BookStore --mode replace
```

The standard layout gets a sibling `vue/` directory. A flat backend stays in place. `--solution` accepts either the project root or backend directory. In `replace` mode (the default), existing `angular/` and `react/` directories are renamed to backups; `keep` retains those directories for side-by-side migration. An existing target Vue directory is backed up in either mode before generating a fresh frontend. Existing backups are preserved by selecting a free numbered name.

| Option | Behavior |
| --- | --- |
| `--solution <path>` | Explicit root; otherwise discovered upwards. |
| `--mode <replace\|keep>` | Rename the old UI or retain it; default `replace`. |
| `--dir`, `--port`, `--modules`, `--template` | Same frontend-generation meanings as `new`. |
| `--package-manager`, `--skip-install`, `--skip-proxy`, `--with-source-code` | Same installation/generation meanings as `new`. |
| `--skip-backend-config` | Does not synchronize backend configuration; exposes any required localization files for manual integration. |
| `--force` | Allows an uncommitted Git working tree. It does not mean “overwrite every file.” |
| `--dry-run` | Prints text diffs, renames and binary-file changes without writing or installing. |

Backend settings are edited as JSON with comments preserved. The conversion does not modify C# implementation files. It copies changed files before editing and rolls back its file changes on failure. Review the preview and preserve your work before allowing a dirty working tree. Installation and external processes can still have effects outside the tracked text diff.

The frontend origin, OpenIddict client RootUrl, CORS, redirect allow-list and an existing AngularUrl are synchronized where applicable. **Run DbMigrator again** so the client redirect records in the database match those settings. `--mode keep` also requires distinct frontend ports and allowed origins. See [existing solutions](/guide/existing-solution) for the complete operational sequence.

## Select module UIs and localization {#module-selection}

By default `new` and `switch-ui` inspect the solution's application/HTTP package references. Excluded optional backend modules remain excluded. `--modules` replaces that selection; it does not install missing backend endpoints, policies or licensing.

| Template selection | Relationship |
| --- | --- |
| `account` / `account-pro` | Choose one public account UI. |
| `identity` / `identity-pro` | Choose one identity UI. |
| `tenant-management` / `saas` | Choose one tenant administration UI. |
| `setting-management`, `feature-management` | Shared management surfaces. |
| `account-pro-admin` | Account Pro administrative settings; requires `setting-management`. |
| `audit-logging`, `language-management`, `text-template-management`, `openiddict-pro`, `gdpr` | Optional commercial-backend module UIs. |
| `chat`, `cms-kit-pro` | Each requires `setting-management` in an explicit selection. |
| `file-management` | Optional file-management UI. |

```bash
abpv new Acme.Basic --no-backend --backend https://localhost:44305
abpv new Acme.Pro --no-backend --backend https://localhost:44305 --modules account-pro,account-pro-admin,identity-pro,saas,setting-management,feature-management,chat,file-management,cms-kit-pro
```

Frontend-only defaults are `account,identity,tenant-management,setting-management,feature-management`. Explicit selections must include their declared required blocks; the CLI reports a missing requirement rather than silently adding it. Permission Management is a supporting UI dependency used by other modules, not a selectable template route block. A package retained as a peer/support dependency does not mean its administration routes have been enabled. Selected blocks are recorded in `package.json.abpVue.modules`; unused conditional dependencies and module-specific style imports are removed while required runtime peers remain.

Only **Chat, File Management and CMS Kit Pro** need supplemental application texts: respectively 25, 12 and 81 keys per supported culture (`en`, `zh-Hans`, `zh-Hant`, `ar`). The CLI merges only the selected resources into the backend application's default localization resource, preserving existing application overrides. OSS selections do not receive those dictionaries. Other modules consume their backend resources directly.

With `--no-backend`, or `switch-ui --skip-backend-config`, required JSON files and instructions are emitted under `.abpvue/backend-localization/`. Merge them into your backend resource and restart/reload it before expecting those labels to resolve. Editing `abpVue.modules` later does not run this integration again. For installing a module after project creation, follow its [module guide](/modules/) for backend, packages, providers, routes, styles and text integration.

## Generate API clients: proxy {#proxy}

From the frontend directory:

```bash
abpv proxy add --module app
abpv proxy refresh --dry-run
abpv proxy refresh
abpv proxy remove --module app
```

`add` selects one, several comma-separated module IDs, or `all`. `refresh` replays `src/proxy/generate-proxy.json`. `remove` removes the named selection and regenerates the remainder. The IDs come from `api-definition.modules`, not the npm package name or necessarily your project name.

| Option | Default and behavior |
| --- | --- |
| `--module`, `-m <ids>` | Selection for add/remove; interactive selection when applicable. |
| `--target <dir>` | `src/proxy`. |
| `--url <backend>` | Explicit `--url`, then the URL recorded in proxy metadata, then project runtime configuration, then `VITE_API_URL`. |
| `--source <file>` | Saved API-definition JSON instead of a live backend. |
| `--config-source <file>` | Matching saved application configuration alongside `--source`. |
| `--token <token>` | Authenticated metadata, including granted policy names. |
| `--insecure` | Accepts a local development certificate during CLI retrieval. |
| `--service-type <type>` | `application` (default), `integration`, or `all`. |
| `--root-namespace <name>` | Removes that leading namespace from generated directories. |
| `--api-name <name>` | Overrides the generated remote-service name. |
| `--core-import <path>` | Advanced Core import override, including generation of Core's own proxies. |
| `--no-index`, `--no-validators`, `--no-policy-names` | Disables the corresponding generated output. |
| `--dry-run` | Previews output without writing it. |

Output includes DTO interfaces/enums, Promise-based services, validators, policy constants and optional barrels. Metadata records the options, including explicit false values, so refresh can reproduce them. Its recorded URL takes precedence over later runtime-file edits: use `proxy refresh --url <backend>` to deliberately change the target. Page generation uses the same recorded-URL precedence. Commit the generated business proxies with that record. Do not hand-edit a generated DTO to hide incorrect backend metadata.

```bash
abpv proxy add --module app --source ./metadata/api-definition.json --config-source ./metadata/application-configuration.json
abpv proxy refresh --source ./metadata/api-definition.json --config-source ./metadata/application-configuration.json --dry-run
```

Offline files should come from the same backend version/context. Keep access tokens out of saved metadata. `--insecure` does not change browser certificate trust or production TLS. Built-in module services are already exported by their package `/proxy` entries; generating them again makes your application responsible for that second copy. See [API proxies](/guide/backend) for consumption and cancellation.

## Generate a business page: generate {#generate}

```bash
abpv generate Book --dry-run
abpv generate Book --policy BookStore.Books --icon "bi bi-book"
```

Generate the application proxy first. The command creates `src/pages/BooksPage.vue` and inserts its route into `src/routes.ts`. It infers list/detail/create/update/delete from HTTP shapes, then uses recorded proxy options to match the emitted service and DTO names. It does not depend on an exact C# method name.

| Option | Default and behavior |
| --- | --- |
| `--module`, `-m <id>` | Narrows API-definition search. |
| `--target <dir>`, `--proxy <dir>` | `src/pages` and `src/proxy`. |
| `--routes <file>`, `--no-router` | `src/routes.ts`; optionally skip route insertion. |
| `--resource <name>` | Backend default localization resource unless specified. |
| `--route <path>`, `--menu <key>`, `--icon <class>` | Override inferred route/menu metadata. |
| `--policy <name>` | Base policy; matching action policies are reused, otherwise Create/Update/Delete suffixes are used. |
| `--url`, `--source`, `--config-source`, `--token`, `--insecure` | Metadata inputs as with proxy. |
| `--auto-imports`, `--no-auto-imports` | Common imports follow `package.json.abpVue.autoImports` unless overridden. |
| `--extension-module <name>` | Legacy compatibility option; application pages do not register module extensions. |
| `--force` | Replaces the **entire existing page**. |
| `--dry-run` | Previews the inferred page and route changes. |

The page is ordinary application-owned Vue code: columns, controls, requests, policies and modal state live together. Review inferred fields, relation lookups, business labels and policies. Unsupported complex properties need explicit implementation. Keep concurrency stamps/extra properties in updates, and keep server validation as the authority. Existing routes are preserved; the command cannot move a generated page onto an occupied route. [Business pages](/guide/crud-page) explains generated behavior; [BookStore tutorial](/tutorials/) builds a complete book-management page from scratch.

## Release installed source: add-package and eject {#add-package}

```bash
abpv add-package --list-source-ready
abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
abpv add-package @lsw-abpvue/identity --with-source-code
abpv eject @lsw-abpvue/identity
abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
```

`add-package` requires `--with-source-code`; it **does not install an npm package**. Install a module with your package manager and register it using its module guide. `eject` is the alias that supplies `--with-source-code`. Both accept a comma-separated positional list, `--list-source-ready` and `--dry-run`.

Source is copied to `packages/<package-basename>`, TypeScript paths/build aliases resolve the original import name to it, required direct dependencies are added to the application, and `.abpvue/source-code.json` records the source version. Install again after changes to the dependency manifest. Existing destinations and colliding package basenames are guarded. `all` expands direct `@lsw-abpvue/*` dependencies/devDependencies in the application manifest, excluding framework layers; it does not recursively scan node_modules or select arbitrary third-party modules. Among those packages it selects releasable module packages; framework/theme packages require an explicit name, as shown for Basic Theme.

Local source now belongs to your application. Updates report newer changelog sections but do not overwrite it or move its recorded source version. To return to npm, remove the local source directory, its path/alias entries and its source record, then reinstall; keep the package dependency. [Source ownership](/guide/source-code) explains when to choose source release over contributors or replacement.

## Create a module package: create-lib {#create-lib}

```bash
abpv create-lib Blogging --package @acme/blogging-vue --target packages/blogging
```

| Option | Behavior |
| --- | --- |
| Positional name | Required module identifier such as `Blogging`; missing input is an error. |
| `--package <name>` | Defaults to `abp-vue-blogging` for `Blogging` (kebab-case). |
| `--target <dir>` | Defaults to `./blogging` for `Blogging` (kebab-case). |
| `--description <text>` | Package description. |
| `--template <dir>` | Custom library template. |
| `--dry-run` | Previews the scaffold. |

The standalone package has root, `/config` and `/proxy` entries, an extensible starter page, routes, component keys, build/typecheck/test configuration and declaration tooling. It uses RestService initially so it can compile before a business proxy exists. The starter endpoint/policy/DTO is illustrative; replace it with your backend's contract. Build the package, install it in a host, register lightweight config and lazy routes, and test the packed archive. See [module development](/development/module-development) for the complete workflow.

## Diagnose a project: doctor {#doctor}

Run from the frontend directory. In the standard layout above, the backend is at `../aspnet-core`:

```bash
abpv doctor
abpv doctor --offline
abpv doctor --solution ../aspnet-core --token "$ACCESS_TOKEN"
```

`doctor` reads the project and reports environment, backend reachability, certificate, CORS/client/redirect configuration, versions, proxy freshness, object-extension coverage and released source. `--solution` selects the backend solution path; `--offline` skips network-dependent checks; `--token` completes authenticated metadata checks. Skipped checks are reported separately.

Diagnostics recognize ABP **10.7 and 11.0**. See [compatibility](/release/compatibility) for open source and commercial module coverage. Proxy freshness regenerates in memory with recorded options and compares files. Extension coverage reports backend properties that cannot be mapped. Inspect their types and visibility configuration when reported.

If CLI checks pass but sign-in still fails, use [troubleshooting](/guide/troubleshooting) to inspect browser requests and responses. Remove tokens before sharing authenticated diagnostic output.

## Update frontend packages: update {#update}

```bash
abpv update --dry-run
abpv update --tag alpha --dry-run
abpv update --to 0.1.0
pnpm install
```

`--to <version>` selects an exact release; otherwise `--tag <tag>` (default `latest`) is resolved in the registry. Select prerelease channels explicitly. The command updates plain `@lsw-abpvue/*` semver ranges together while retaining modifiers such as `^`. It lists tags, file/Git dependencies and released-source packages that it leaves unchanged.

Registered migrations run in version order. Released source receives a summary of newer relevant changelog sections, using installed notes or the exact target archive where available; missing notes/network failures are reported. Local source is not merged automatically. The command does not install the updated dependencies. Review the manifest, install, then typecheck/build and exercise affected workflows. It does not upgrade the .NET backend or regenerate application-owned pages. See [upgrading](/release/upgrading).

## Configuration, previews and automation {#configuration}

| File | Responsibility |
| --- | --- |
| `public/dynamic-env.json` | Public frontend/API/authentication addresses; never secrets. |
| `package.json` | Dependency versions, `abpVue.modules`, automatic-import preference. |
| `src/proxy/generate-proxy.json` | Business proxy selection and replayable options. |
| `.abpvue/source-code.json` | Released package source paths and original versions. |
| `.abpvue/backend-localization/` | Manual text integration when no backend configuration was written. |
| `src/routes.ts` | Application routes; page generation inserts here by default. |

Mutating commands support `--dry-run`; `doctor` is read-only. Dry-run output describes that command's proposed work, not the success of subsequent database seeding or browser requests. Read each command's overwrite policy: `switch-ui --force` permits a dirty tree, while `generate --force` replaces a page.

In CI, pin CLI/runtime versions, supply explicit metadata and selections, and inspect a dry run before accepting regenerated files. Commit reviewed proxy inputs/options according to your data policy, not tokens. A lockfile may need updating after source release adds direct dependencies; regenerate it intentionally before a frozen production install. Separate backend generation, seeding, dependency installation, proxy generation and frontend build logs so failures identify the phase that needs repair.
