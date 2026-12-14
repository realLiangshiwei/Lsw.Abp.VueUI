# CLI

The `@lsw-abpvue/cli` package provides two equivalent commands, `abpv` and `abpvue`. For a walkthrough from setup to sign-in, see [Create a solution](/guide/new-solution) or [Use an existing solution](/guide/existing-solution).

| Task | Command or guide |
| --- | --- |
| Install the CLI and check prerequisites | [Installation](#installation) |
| Create a solution or a standalone frontend | [new](#new) |
| Add Vue to an existing backend | [switch-ui](#switch-ui) |
| Choose module UIs and translations | [Module selection](#module-selection) |
| Generate or refresh API clients | [proxy](#proxy) |
| Generate a CRUD page | [generate](#generate) |
| Copy installed source into the app | [add-package / eject](#add-package) |
| Create a reusable module package | [create-lib](#create-lib) |
| Diagnose integration issues | [doctor](#doctor) |
| Upgrade frontend packages | [update](#update) |
| Find project files and automate checks | [Configuration and CI](#configuration) |

## Installation {#installation}

The CLI requires Node 20.12 or later. Use Node `^20.19.0 || >=22.12.0` to run the generated Vite 8 frontend as well.

```bash
npm install -g @lsw-abpvue/cli
abpv --help
```

For one-off use, run the CLI with `npx` instead of installing it globally.

```bash
npx @lsw-abpvue/cli --help
```

`abpv new` calls the **official ABP CLI** (`abp`) to create the backend. Install the appropriate .NET SDK and ABP CLI first. See [prerequisites](/guide/prerequisites).

Generated frontends include a local CLI. Inside the frontend directory, replace `abpv` with `pnpm abpv` in the examples to keep generated code in sync with the installed packages.

```bash
cd vue
pnpm abpv --help
pnpm abpv proxy --help
```

## new {#new}

`abpv new <name> [options]`

Run from the parent directory. This example creates a MongoDB solution with the backend in `Acme.BookStore/aspnet-core/` and the frontend in `Acme.BookStore/vue/`. The CLI checks for existing directories before writing.

```bash
abpv new Acme.BookStore -d mongodb
```

Next, [install backend web assets, run DbMigrator and start the hosts](/guide/new-solution#start-backend) to initialize the database and run the application.

Choose one of the following alternatives for a new project. To include the Books API and a sample Vue page, run the following command in a fresh directory.

```bash
abpv new Acme.BookStore --sample-crud
```

To set the output directory and frontend port, use `-o` and `--port`.

```bash
abpv new Acme.BookStore -o ./projects/bookstore --port 5173
```

To use a remote backend, generate just the frontend in `Acme.Frontend/`. Configure the browser client, allowed origins and redirect URLs on the server.

```bash
abpv new Acme.Frontend --no-backend --backend https://localhost:44305
```

| Option | Description |
| --- | --- |
| `-o`, `--output-folder <path>` | Project root. Defaults to the solution name. |
| `--dir <path>` | Frontend subdirectory, default `vue`. Keep it inside the project and outside the backend. |
| `--port <n>` | Development port, default `4200`. Use a decimal integer from 1 to 65535. |
| `--backend <url>` | Override the detected API URL. The fallback is `https://localhost:44300`. |
| `--no-backend` | Write only the frontend at the project root. Ignores `--dir`. |
| `--modules <list>` | Replace the [default modules](#module-selection) with a complete comma-separated list. |
| `--sample-crud` | Include the Books sample. With `--no-backend`, the existing server must provide the Books API. |
| `--template <dir>` | Use a custom Vue template directory. |
| `--package-manager <name>` | Choose `pnpm` (default), `npm` or `yarn`. |
| `--skip-install` | Skip dependency installation. |
| `--skip-proxy` | Skip application proxy generation. |
| `--with-source-code <list>` | [Copy source](#add-package) after installation. Pass comma-separated package names or `all`. |
| `--dry-run` | Preview the frontend without generating a backend or installing packages. |

By default, `abpv new` passes `-t app -u no-ui` to `abp new`. Use `-t <template>` to select the backend template and `-uost` to request the open-source template. Otherwise, the official CLI selects the edition based on your sign-in and license. Database and auth server options pass through to `abp new`.

A preview has no backend to inspect. If you omit `--modules`, the preview uses the [frontend-only defaults](#module-selection). The actual run selects modules from the generated backend’s references.

::: details Argument handling and deferred source copying

Supply a value after the option or with `=value`. Values can contain `=`. Missing values and invalid ports cause an error. `abpv` handles `-csf` and `--create-solution-folder` to avoid a nested project folder. It rejects `-u` and `--ui-framework` because Vue supplies the frontend.

If you combine `--with-source-code` with `--skip-install`, install the dependencies first, then run the command printed by the CLI to copy the source.

:::

## switch-ui {#switch-ui}

`abpv switch-ui [options]`

Add Vue to an existing ABP solution. In a standard layout the CLI creates `vue/` alongside `aspnet-core/`. A flat backend stays in place. Save your work and preview changes from the solution root, backend, frontend or a subdirectory.

```bash
abpv switch-ui --dry-run
```

::: warning Existing Vue directories
Both modes back up an existing target Vue directory before generating a new one. `keep` preserves only the Angular and React directories. Backups use the next available number when needed.
:::

**For a side-by-side migration**, choose a separate port for Vue and preview the exact options you plan to use.

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
```

After reviewing the changes, apply them.

```bash
abpv switch-ui --mode keep --port 5173
```

**To replace the existing frontend**, use the default `replace` mode. It renames `angular/` and `react/` to backups. This example runs from the project’s parent directory.

```bash
abpv switch-ui --solution ./Acme.BookStore --mode replace
```

| Option | Description |
| --- | --- |
| `--solution <path>` | Project root or backend directory. By default, the CLI searches upward from the current directory. |
| `--mode <mode>` | Choose `replace` (default) or `keep` for Angular and React. |
| `--dir <path>` | Frontend subdirectory, default `vue`. |
| `--port <n>` | Development port, default `4200`. |
| `--modules <list>` | Replace the [detected modules](#module-selection) with a complete comma-separated list. |
| `--template <dir>` | Use a custom Vue template directory. |
| `--package-manager <name>` | Choose `pnpm` (default), `npm` or `yarn`. |
| `--skip-install` | Skip dependency installation. |
| `--skip-proxy` | Skip application proxy generation. |
| `--with-source-code <list>` | [Copy source](#add-package) after installation. Pass comma-separated package names or `all`. |
| `--skip-backend-config` | Leave backend configuration unchanged and export any translations for manual integration. |
| `--force` | Allow uncommitted Git changes. |
| `--dry-run` | Preview text changes, renames and binary file changes without writing files or installing packages. |

The CLI preserves JSON comments and leaves C# implementation files unchanged. It backs up files and rolls back its file edits on failure. Check package installation and other external processes separately.

Review the frontend origin, OpenIddict client `RootUrl`, CORS, allowed redirects and any existing `AngularUrl`. If you pass `--skip-backend-config`, configure them manually. When running both frontends, allow both sets of origins and redirects.

**Run DbMigrator again** to update client records. Restart the hosts and [verify sign-in](/guide/existing-solution).

## Module selection {#module-selection}

`new` and `switch-ui` select Vue modules from the backend’s package and project references. `--modules <list>` **replaces the entire selection**. The backend must provide the required APIs, permissions and licenses.

Without a local backend, the defaults are `account`, `identity`, `tenant-management`, `setting-management` and `feature-management`.

```bash
abpv new Acme.Basic --no-backend --backend https://localhost:44305
```

For a Pro backend with Account Pro, Identity Pro and Chat, include Setting Management as a dependency of Chat.

```bash
abpv new Acme.Pro --no-backend --backend https://localhost:44305 \
  --modules account-pro,identity-pro,chat,setting-management
```

- Choose at most one option in each pair. The pairs are `account` and `account-pro`, `identity` and `identity-pro`, and `tenant-management` and `saas`.
- `account-pro-admin`, `chat` and `cms-kit-pro` each require `setting-management`. The CLI reports a missing dependency.
- Other optional Pro modules include `audit-logging`, `language-management`, `text-template-management`, `openiddict-pro`, `gdpr` and `file-management`.
- Permission Management provides dialogs for other modules and has no standalone option.

The CLI records the selection in `package.json` under `abpVue.modules`. It keeps required peer dependencies and removes unused conditional dependencies and style imports. To add a module later, follow [manual integration](/modules/manual-integration). Editing the record alone leaves the existing registrations unchanged.

With `--no-backend` or `--skip-backend-config`, some modules require [manual integration of translations](/modules/manual-integration#module-localization).

## proxy {#proxy}

`abpv proxy <add|refresh|remove> [options]`

Start the backend and run the command from the frontend directory. Look up your application module ID in `api-definition.modules`. This example uses `app`. For built-in modules, import services directly from each package’s `/proxy` entry.

```bash
abpv proxy add --module app
```

Use `add` to extend the current selection. With `all`, the CLI records the IDs it finds, so future refreshes use that same list.

Commit the generated DTOs, enums, Promise-based services, validators and policy constants with `src/proxy/generate-proxy.json`. Fix incorrect metadata on the backend before regenerating. See [API proxies](/guide/backend) for service calls and cancellation.

### Refresh or remove clients

After a backend change, preview the files that `refresh` would update. By default, it reuses recorded IDs and options, including explicit `false` values. **Passing `--module` to `refresh` replaces the entire module list.**

```bash
abpv proxy refresh --dry-run
```

Apply the changes after review.

```bash
abpv proxy refresh
```

Only use `remove` to drop a module and regenerate the remaining clients.

```bash
abpv proxy remove --module app
```

| Option | Description |
| --- | --- |
| `-m`, `--module <ids>` | Comma-separated module IDs. `add` and `refresh` also accept `all`. `remove` requires explicit IDs. |
| `--target <dir>` | Output directory, default `src/proxy`. |
| `--service-type <type>` | Choose `application` (default), `integration` or `all`. |
| `--root-namespace <name>` | Strip a leading namespace from generated directories. |
| `--api-name <name>` | Override the remote service name. |
| `--core-import <path>` | Override the Core import path, including for Core’s own proxies. |
| `--no-index` | Skip index files. |
| `--no-validators` | Skip validator maps. |
| `--no-policy-names` | Skip policy constants. |
| `--dry-run` | Preview file writes and removals. |

You can select modules interactively in a terminal on the first run. In CI, pass explicit IDs.

### Metadata sources {#metadata}

`proxy` and `generate` share the following options. When reading live metadata, the CLI uses the first available backend URL in this order.

1. `--url <backend>`.
2. The URL in the proxy record. To change it, run `abpv proxy refresh --url <backend>`.
3. `public/dynamic-env.json`.
4. `VITE_API_URL` in the project’s environment files.

| Option | Description |
| --- | --- |
| `--url <backend>` | Override the recorded backend URL. |
| `--token <token>` | Read authenticated metadata. |
| `--insecure` | Accept a development certificate in the CLI only. Limit use to local development. |
| `--source <file>` | Read a saved `api-definition.json`. |
| `--config-source <file>` | Read the `application-configuration.json` that matches `--source`. |

::: details Generate offline from saved JSON files

Use `--source` and `--config-source` from the same backend version and context. The application configuration supplies object extension validators and granted policy names. Keep access tokens out of saved files.

```bash
abpv proxy add --module app \
  --source ./metadata/api-definition.json \
  --config-source ./metadata/application-configuration.json
```

Supply the files again for an offline refresh.

```bash
abpv proxy refresh --dry-run \
  --source ./metadata/api-definition.json \
  --config-source ./metadata/application-configuration.json
```

:::

## generate {#generate}

`abpv generate <entity> [options]`

First [generate the proxy](#proxy) for the module that exposes the Books API. From the frontend directory, preview the CRUD page and route.

```bash
abpv generate Book --dry-run
```

Use the actual base policy from your backend. This example writes `src/pages/BooksPage.vue` and adds a route to `src/routes.ts`.

```bash
abpv generate Book --policy BookStore.Books --icon "bi bi-book"
```

The CLI infers list, detail, create, update and delete operations from HTTP endpoints. It matches DTO and service names using your recorded proxy options. To load the API definition, use the same [metadata options](#metadata) as `proxy`.

| Option | Description |
| --- | --- |
| `-m`, `--module <id>` | Limit the search to one module. |
| `--target <dir>` | Page directory, default `src/pages`. |
| `--proxy <dir>` | Proxy directory, default `src/proxy`. |
| `--routes <file>` | Route file, default `src/routes.ts`. |
| `--no-router` | Skip route and menu insertion. |
| `--resource <name>` | Override the backend’s default localization resource. |
| `--route <path>` | Set the route path. |
| `--menu <key>` | Set the menu entry’s localization key. |
| `--icon <class>` | Set the menu icon class. |
| `--policy <name>` | Set the base policy. The CLI reuses matching action policies or appends `Create`, `Update` or `Delete`. |
| `--auto-imports`, `--no-auto-imports` | Enable or disable auto-imports. Defaults to `abpVue.autoImports` in `package.json`. |
| `--extension-module <name>` | Legacy option. Application pages register no module extensions. |
| `--force` | **Replace the entire page**, including local edits. Existing routes remain protected. |
| `--dry-run` | Preview page and route changes. |

You own the generated Vue page. Review columns, controls, lookups, labels, policies and complex properties. Preserve concurrency stamps and extra properties on update, and keep server-side validation. See [generated business pages](/guide/crud-page) or [build a Books page from scratch](/tutorials/).

## add-package / eject {#add-package}

`abpv add-package <packages> --with-source-code [options]`

`abpv eject <packages> [options]`

Both commands copy installed source into your app. Install the module with your package manager and follow its [module guide](/modules/) to register it. List eligible packages and preview the changes before copying.

```bash
abpv add-package --list-source-ready
abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
```

To copy Identity, run **one** of the following commands. `eject` includes `--with-source-code` automatically.

```bash
abpv add-package @lsw-abpvue/identity --with-source-code
```

```bash
abpv eject @lsw-abpvue/identity
```

| Argument or option | Description |
| --- | --- |
| `<packages>` | Comma-separated package names or `all`. |
| `--with-source-code` | Required to copy source with `add-package`. Implicit with `eject`. |
| `--list-source-ready` | List eligible packages. No package name is required. |
| `--dry-run` | Preview file and dependency changes. |

`all` selects eligible `@lsw-abpvue/*` modules from the app’s `dependencies` and `devDependencies`. Name framework and theme packages explicitly. This example also includes Basic Theme.

```bash
abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
```

The CLI copies files to `packages/<package-basename>`, points TypeScript paths and build aliases there and records the original version in `.abpvue/source-code.json`. Existing folders and name collisions are protected. Reinstall if the command added direct dependencies.

**You now maintain the local copy.** Updates leave it and its recorded version untouched. To switch back to npm, preserve your edits, remove the local folder, paths, aliases and source record, keep the package dependency and reinstall. See [source ownership](/guide/source-code).

## create-lib {#create-lib}

`abpv create-lib <name> [options]`

Create a reusable Vue module package. Supply the module name, such as `Blogging`.

```bash
abpv create-lib Blogging --package @acme/blogging-vue --target packages/blogging
```

| Option | Description |
| --- | --- |
| `--package <name>` | npm package name. Defaults to `abp-vue-blogging` for `Blogging`. |
| `--target <dir>` | Output directory, default `./blogging` for `Blogging`. The directory must be new. |
| `--description <text>` | Set the package description. |
| `--template <dir>` | Use a custom library template directory. |
| `--dry-run` | Preview files to create. |

The package includes root, `/config` and `/proxy` entries, an extensible starter page, routes, component keys and tooling for builds, type checks, declarations and tests.

The page uses `RestService` until you supply a proxy. Replace the sample endpoint, policy and DTO with your backend contract. Then [build and test the package in a host app](/development/module-development), including its configuration and lazy routes.

## doctor {#doctor}

`abpv doctor [options]`

Run this read-only check in the frontend directory. It checks your tools, backend connection, certificates, CORS, sign-in and redirect settings, package versions and local source copies.

```bash
abpv doctor
```

| Option | Description |
| --- | --- |
| `--solution <path>` | Backend solution path. By default, the CLI searches upward. |
| `--offline` | Skip network checks. The report lists skipped checks separately. |
| `--token <token>` | Check authenticated metadata. Remove tokens before sharing output. |

When the backend is unavailable, run offline checks.

```bash
abpv doctor --offline
```

In a standard layout, point to the backend directory and check authenticated metadata.

```bash
abpv doctor --solution ../aspnet-core --token "$ACCESS_TOKEN"
```

- Diagnostics recognize **ABP 11.0 and 10.7**. See [compatibility](/release/compatibility) for open-source and commercial coverage.
- To check for **outdated proxies**, the CLI regenerates clients in memory with the recorded options and compares them to disk. Preview [proxy refresh](#proxy) to inspect the changes.
- For **unmapped object extensions**, check the backend properties’ types and visibility.

If sign-in still fails after these checks, [inspect the browser requests](/guide/troubleshooting).

## update {#update}

`abpv update [options]`

Preview changes to `@lsw-abpvue/*` packages from the frontend directory. These examples check the stable release and the `alpha` tag.

```bash
abpv update --dry-run
abpv update --tag alpha --dry-run
```

| Option | Description |
| --- | --- |
| `--to <version>` | Target an exact published version. Takes precedence over `--tag`. |
| `--tag <tag>` | Registry tag, default `latest`. Select a prerelease tag explicitly. |
| `--dry-run` | Preview dependency changes and migrations. |

Run `abpv update` to upgrade to `latest`. To target a specific release, replace `0.1.0` with a version at least as recent as the installed one.

```bash
abpv update --to 0.1.0
```

The CLI updates standard version ranges, preserves modifiers such as `^` and runs migrations in version order. It lists skipped tags, file and Git dependencies, and local source copies. For local copies, it summarizes upstream changes from installed changelogs or the target archive and reports missing logs or network failures.

Review the manifest, then install the dependencies.

```bash
pnpm install
```

Run type checks, build and verify affected workflows. Handle backend upgrades, application pages and local source merges separately. See [upgrading](/release/upgrading).

## Configuration, previews and automation {#configuration}

- `public/dynamic-env.json` holds public app, API and authentication addresses. Keep secrets out of it.
- `package.json` records dependencies, `abpVue.modules` and `abpVue.autoImports`.
- `src/proxy/generate-proxy.json` records the selected API modules and generator options.
- `src/routes.ts` receives new page routes by default.
- `.abpvue/source-code.json` tracks local source paths and original versions.
- `.abpvue/backend-localization/` contains translations for manual integration.

Use `--dry-run` to inspect a command before it writes files. Check database seeding and browser requests separately. Remember that `switch-ui --force` permits a dirty working tree, while `generate --force` replaces a whole page.

In CI, pin the CLI and runtime versions because registry tags can move. Provide explicit module IDs and metadata, review generated files and keep tokens out of version control. Refresh the lockfile after dependency changes before running a frozen install. Log backend generation, seeding, installation, proxy generation and frontend build separately to locate failures.
