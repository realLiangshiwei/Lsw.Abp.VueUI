---
prev:
  text: Environment requirements
  link: /guide/prerequisites
next:
  text: Project structure
  link: /development/structure
---

# Create a solution

Create `Acme.MyApp` in an empty directory, then sign in to Vue and open the user list. This example uses MongoDB and runs the API and authentication service on the same host.

Already have an ABP backend? Follow [Use an existing solution](./existing-solution).

## Create the project {#create-project}

Check the [environment requirements](./prerequisites). Install the Vue UI CLI if you haven't already.

```bash
npm install -g @lsw-abpvue/cli
```

Create the project with `-uost` for the open-source template and `-d mongodb` for MongoDB.

```bash
abpv new Acme.MyApp -uost -d mongodb
```

The CLI generates the backend in `aspnet-core/` and the frontend in `vue/`. Until the backend starts, the CLI may report that it skipped application proxy generation.

```text
Acme.MyApp/
├── aspnet-core/
│   └── src/
└── vue/
    ├── public/dynamic-env.json
    ├── src/main.ts
    └── src/routes.ts
```

::: details How do I choose a different template, port or set of modules?
If you omit `-uost`, the official CLI selects a backend template based on your login and subscription. The Vue UI CLI [selects modules](/cli/#module-selection) from the backend's application and HTTP package references.

The frontend defaults to port 4200. Use `--port` to change it. Add `--sample-crud` to generate the Books API and a starter page. See the [CLI handbook](/cli/#new).
:::

## Initialize and start the backend {#start-backend}

Check that MongoDB is listening locally on port 27017 and that the backend connection string points at the intended development database. If you don't have a running instance, you can create one with Docker.

```bash
docker run -d --name myapp-db -p 127.0.0.1:27017:27017 mongo:8
```

### Install web assets and seed the database

Continue in the **first terminal**, in the directory where you created the project. Run DbMigrator inside its project directory so it reads the correct `appsettings.json`.

```bash
cd Acme.MyApp/aspnet-core
abp install-libs
cd src/Acme.MyApp.DbMigrator
dotnet run
```

The `abp install-libs` command installs the assets used by the authentication server and other backend pages. Wait for DbMigrator to seed the database, development account and OpenIddict client and exit successfully.

### Run the API host

In the same terminal, start the host and leave it running.

```bash
cd ../Acme.MyApp.HttpApi.Host
dotnet run
```

Open the printed HTTPS address with `/swagger` appended. Check that you can see the API list before starting Vue. Reuse the database on subsequent runs. If you stopped the sample container, restart it with `docker start myapp-db`.

## Start Vue and sign in

Open a **second terminal** in `Acme.MyApp/vue`. The CLI installs frontend dependencies by default. If installation failed or you skipped it, run `pnpm install` first.

```bash
pnpm abpv doctor
pnpm dev
```

1. Open the URL printed by Vite and select **Login**. The browser redirects to the authentication server.
2. Sign in with the local development account seeded by the backend. The default is usually `admin` with password `1q2w3E*`. Change default credentials before deployment.
3. Back in Vue, open **Administration → Identity management → Users** (`/identity/users`). Check that the list loads and that you stay signed in after a refresh.

<DocsImage src="/images/modules/identity-users.png" alt="Identity user list after sign-in" :width="1440" :height="1000" />

Sign out and confirm you can return to a public page. If sign-in fails, start [troubleshooting](./troubleshooting) with the first failed browser request.

## Project configuration {#what-was-configured}

- `vue/public/dynamic-env.json` stores the frontend, API and authentication URLs. If your solution has a separate authentication server, run it too and keep the API URL and issuer distinct.
- `vue/src/main.ts` registers Core, routing, OAuth, the theme and selected modules. The routes live in `vue/src/routes.ts`.
- The CLI updates the backend client URLs, CORS and redirect settings. DbMigrator applies the client configuration to the database.

## Continue development

Explore the [project structure](/development/structure) of `Acme.MyApp`. From there, adjust the [runtime configuration](./configuration) or add [application modules](/modules/).

To practice building a complete business page, follow the [BookStore tutorial](/tutorials/). It creates a separate project, `Acme.BookStore`, with Books and Authors APIs.
