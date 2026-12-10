# Create a solution

Create an ABP backend and a Vue frontend, initialize the database and sign in. This guide uses MongoDB and a combined API/authentication host.

## Create the project {#create-project}

Install the Vue UI CLI; skip this command if it is already installed:

```bash
npm install -g @lsw-abpvue/cli
```

Backend creation also needs a .NET SDK and the official `abp` CLI; Vue uses Node and pnpm. Create the ABP backend and generate the Vue frontend:

```bash
abpv new Acme.MyApp -d mongodb
```

`-d mongodb` selects MongoDB. For tool versions and installation help, see [environment requirements](./prerequisites).

The generated project has this structure:

```text
Acme.MyApp/
├── aspnet-core/
│   ├── src/
│   └── test/
└── vue/
    ├── public/dynamic-env.json
    ├── src/main.ts
    └── src/routes.ts
```

The official `abp` CLI chooses the backend template according to your login and subscription. Vue selects module UIs from the generated backend's actual application/HTTP references. See [module selection](/cli/#module-selection) for PRO alternatives and explicit module lists.

The default application has a welcome page and selected module screens. `--sample-crud` additionally supplies the Books teaching backend/page. It is optional and not needed to manage users or settings. `--port` sets the frontend address during generation; see the [CLI handbook](/cli/#new) for other solution shapes.

## Initialize and start the backend {#start-backend}

This example expects MongoDB on port 27017. Use an existing service, or create one once:

```bash
docker run -d --name myapp-db -p 27017:27017 mongo:8
```

Check the backend's connection string before seeding. Then run from the solution directory:

```bash
cd Acme.MyApp/aspnet-core
abp install-libs
cd src/Acme.MyApp.DbMigrator
dotnet run
cd ../Acme.MyApp.HttpApi.Host
dotnet run
```

`abp install-libs` installs backend web assets; missing assets can cause server errors even though Vue serves its own UI. Run DbMigrator **inside its project directory** so it reads its appsettings. It initializes schema/data and the OpenIddict client used for login. On subsequent starts, reuse the database; if using the example container, start it with `docker start myapp-db`.

Read the host's printed listening URL and open Swagger to confirm it is ready. A separate-auth-server solution requires that server too. The frontend's API URL and issuer may differ; retain their respective generated addresses.

## Start Vue and sign in

In a second terminal, from the solution root:

```bash
cd vue
pnpm install
pnpm abpv doctor
pnpm dev
```

Open the URL printed by Vite. Choose Login: the default authorization-code flow opens the authentication server and returns to Vue. Use the seeded development account, normally `admin` with password `1q2w3E*` unless your backend changed it. Never use development credentials for a deployed application.

Confirm the current user appears and open a permitted module page. On refresh, the session/configuration should restore. Sign out once and confirm the anonymous page is usable.

## What was configured

The template writes runtime addresses and registers Core, router, OAuth, theme and selected module configuration. It synchronizes backend client URLs, CORS and redirect settings; DbMigrator makes the seeded client records effective. Only selected Chat/File/CMS modules add their supplemental localization resources.

For a frontend-only project, use `new --no-backend --backend URL`. Its output is directly at the chosen destination and backend configuration/localization integration is manual. A running remote backend also needs its browser client and allowed origin configured.

## Continue development

Read [project structure](/development/structure) and [configuration](./configuration) to understand the generated files. The [BookStore tutorial](/tutorials/) creates a separate book-management application in another directory and builds its business page step by step. Use the relevant [module guide](/modules/) to configure a built-in module in this application. If the first sign-in fails, use [troubleshooting](./troubleshooting) and inspect the first failing browser request before changing several settings at once.
