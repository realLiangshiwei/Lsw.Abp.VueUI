---
next: false
---

# Environment requirements

## Frontend tools

- The generated Vite 8 project requires **Node.js** 20.19 or later in the 20.x series, or 22.12 or later.
- The examples use **pnpm**. You can also use npm or Yarn. For an existing project, keep its package manager and lockfile.
- Use the global **Vue UI CLI** (`abpv`) to create a project. In the frontend directory, run `pnpm abpv` to use the project's own version.

Check your versions and install the Vue UI CLI.

```bash
node --version
pnpm --version
npm install -g @lsw-abpvue/cli
abpv --help
```

Look for `new` and `switch-ui` in the help output. For prereleases, check the [CLI and runtime package versions](/release/compatibility).

## Backend tools and services

If you only [connect to a remote backend](./existing-solution#remote-backend), ask the backend team for the API URL, authentication URL and browser client settings.

For local development, check the backend project's requirements.

- The **.NET SDK** required by the backend project.
- The **official ABP CLI** (`abp`) to generate the backend and install web assets. If you need to install it, run `dotnet tool install -g Volo.Abp.Studio.Cli`.
- The project's **database** and any other services it uses. The [new solution example](./new-solution) uses local MongoDB.

```bash
dotnet --info
abp --version
```

## Certificates and browser access

If your local backend uses the ASP.NET Core development certificate, run this command to trust it.

```bash
dotnet dev-certs https --trust
```

- Open the API and authentication URLs in a browser and resolve any certificate errors. The `--insecure` option affects only CLI metadata requests. Use it only for local development.
- Choose a free frontend port. Allow the actual origin (scheme, host and port) in CORS, for example `http://localhost:4200`. Register the full sign-in and sign-out callback URLs with OpenIddict, including any deployment subpath.

## Choose an entry point

[Create a solution](./new-solution) · [Use an existing solution](./existing-solution) · [Migrate from Angular](./angular-migration) · [BookStore tutorial](/tutorials/)
