---
prev:
  text: Environment requirements
  link: /guide/prerequisites
next:
  text: API proxies and remote services
  link: /guide/backend
---

# Use an existing solution

If you have the ABP backend source, use `abpv switch-ui` to add Vue. This example keeps the original frontend and runs Vue on port 5173. If you only have an API URL, [connect to a remote backend](#remote-backend).

## Preview the changes {#inspect-the-conversion}

Install the [Vue UI CLI](./prerequisites), then run this command from the solution root. The `--dry-run` option previews changes without writing files.

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
```

Check the target directory, module list and backend configuration changes. Make sure port 5173 is free.

::: warning Save your work first
The `keep` mode leaves `angular/` and `react/` in place. The default `replace` mode renames them as backups. **Both modes back up an existing target Vue directory and generate a new frontend.** By default, the CLI refuses to write when Git has uncommitted changes. Only consider `--force` after saving your work.
:::

Once you've checked the preview, run the same command without `--dry-run`.

```bash
abpv switch-ui --mode keep --port 5173
```

## Project directories {#understand-directory-discovery}

In an Angular project, the new `vue/` directory sits next to `angular/`.

```text
Acme.MyApp/
├── aspnet-core/
├── angular/
└── vue/
```

The CLI [selects module UIs](/cli/#module-selection) from the backend's package references. You'll need to migrate your application pages and install any missing backend modules separately.

For other layouts, use `--solution` to specify the solution root or backend directory and `--dir` to choose a frontend subdirectory under the root. See [switch-ui](/cli/#switch-ui).

## Update the backend configuration {#synchronize-the-backend-and-client-database}

**The CLI updates backend settings even in `keep` mode.** It backs up the JSON files, then updates CORS origins, the OpenIddict client's `RootUrl`, and any existing redirect allowlist and `AngularUrl`. It preserves comments.

1. If you run both frontends, check that both origins and their respective sign-in and sign-out callback URLs are registered.
2. Run `dotnet run` in the backend's DbMigrator project directory. Check the OpenIddict client settings stored in the database.
3. Restart the API and any separate authentication server. Check their URLs against `vue/public/dynamic-env.json`.

If you used `--skip-backend-config`, configure these URLs manually and merge any required [module localization resources](/modules/manual-integration#module-localization).

## Start and verify Vue

Open the frontend directory (`vue/` by default). If dependency installation failed or you skipped it, run `pnpm install` first.

```bash
pnpm abpv doctor
pnpm dev
```

1. Open the URL printed by Vite and sign in with an existing account.
2. If Identity is enabled and your account has `AbpIdentity.Users`, open **Users** (`/identity/users`) and check for the users from your backend. Otherwise, verify the data in a module you can access.
3. Refresh the page, open your profile and sign out. If you kept the original frontend, test sign-in and sign-out there too. If anything fails, [check the requests and callback URLs](./troubleshooting).

## Connect to a remote backend {#remote-backend}

Without backend source, use the [Vue UI CLI](./prerequisites) to generate just the frontend. Replace the example URL with your API address. The CLI can't read the remote project's package references, so [specify a module list](/cli/#module-selection) before generation if the defaults differ from your backend.

```bash
abpv new Acme.Frontend --no-backend --backend https://api.example.com
```

The frontend files go directly in `Acme.Frontend/`.

1. Check the API URL, issuer, client ID, scope and callbacks in `public/dynamic-env.json`. For a separate authentication server, also set `VITE_AUTH_URL` in `.env.development` for the development proxy. See [runtime configuration](./configuration).
2. Confirm the browser client, allowed origins and callback URLs with the backend team. Merge any required [module localization resources](/modules/manual-integration#module-localization).
3. Run `pnpm dev` in `Acme.Frontend/` and [verify sign-in](#start-and-verify-vue).

The `pnpm abpv doctor` command still checks for a local .NET installation and the official ABP CLI. If you only use a remote backend, you can ignore reports that these two tools are missing.

## Next steps {#resume-or-undo-integration}

[Generate application proxies](./backend), then [add routes and menus](/concepts/routes-and-menu). If you kept Angular, [migrate one page at a time](./angular-migration).

::: details How can I restore the original frontend?
If the command fails, the CLI attempts to roll back its file changes. Inspect the files affected by the reported step and restore directories and settings from backups if needed. Review dependency installation and database seeding separately. You may need to restore the original client records.
:::
