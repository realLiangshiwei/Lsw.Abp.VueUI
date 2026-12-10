# Use an existing solution

`switch-ui` adds Vue to an existing ABP backend. It can preserve the current UI for incremental migration or rename it to a backup. It does not migrate Angular/React business components or install missing backend modules.

## Inspect the conversion

Commit or otherwise preserve your existing work. From the solution root:

```bash
abpv switch-ui --dry-run
abpv switch-ui --mode keep --port 5173
```

The first command shows the proposed text changes and renames without applying them. The second keeps `angular/` and `react/` and creates Vue on a different port. Use default `replace` mode to rename those old UI directories aside. An existing target Vue directory is backed up in either mode. Existing backup names are preserved. A dirty Git tree is rejected unless `--force` is supplied; use it only when you have intentionally preserved that work.

## Understand directory discovery

```text
Acme.BookStore/
├── aspnet-core/
├── angular/
└── vue/
```

Run from this root, its backend/frontend directories or their descendants. `--solution` accepts the root or backend path. A flat backend layout is recognized and remains flat. `--dir` is relative to the project root and cannot escape it or overlap a separate `aspnet-core/` directory. In a flat layout, Vue occupies its own subdirectory under the root. The conversion selects module UIs from actual backend application/HTTP references, including PRO variants and optional exclusions.

The [CLI handbook](/cli/#switch-ui) lists all generation flags. For a remote backend without local source, use `new --no-backend` instead, then configure the server manually.

## Synchronize the backend and client database

The CLI updates the relevant configuration for the frontend origin, client RootUrl, CORS, redirect allow-list and existing AngularUrl. It edits JSON with comments preserved, does not change C# implementation code, backs up changed files and rolls back its file changes on failure.

These settings and the **persisted OpenIddict client** are separate. Run the solution's DbMigrator from its own project directory after conversion. When keeping two UIs, ensure their origins and callback URLs are both allowed and their ports differ. Restart the API/authentication hosts after configuration changes.

With `--skip-backend-config`, synchronize those values yourself. Selected Chat/File/CMS supplemental texts are output under the frontend's `.abpvue/backend-localization/` for manual merge. An OSS-only application does not need these dictionaries. Adding a UI block cannot create backend policies or features that the solution does not provide.

## Start and verify Vue

```bash
cd vue
pnpm install
pnpm abpv doctor
pnpm dev
```

Open the printed URL, log in, refresh, open a permitted module, inspect My account and log out. If sign-in fails, check browser requests to the API and authorization server. For separate auth-server solutions, preserve the distinction between API address and issuer.

The generated frontend includes module UIs, not a translation of your existing application pages. Move business pages deliberately: generate your application proxy, build Vue routes and retain backend DTO/policy/localization names. [Angular migration](./angular-migration) explains the differences.

## Resume or undo integration

If a generation phase fails, inspect its reported phase and file changes before retrying. Backups help recover files, but package installation/database seeding are separate actions. To return to your previous UI, restore the reviewed configuration changes and original frontend directory, and reseed/reconfigure client URLs when needed. Keep existing source and data until the replacement has passed your own application checks.
