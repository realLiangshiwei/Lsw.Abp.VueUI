# Environment requirements

An ABP Vue application consists of a Vue SPA, an ABP API and an authorization server, which may share a host. Development also needs the database and any infrastructure selected by your backend. Prepare the backend environment before diagnosing frontend failures.

## Frontend tools

Use a Node version supported by the generated Vite 8 frontend: `^20.19.0 || >=22.12.0` (20.19+ within Node 20, or Node 22.12+). The CLI executable itself accepts Node 20 or newer. Use pnpm, npm or yarn. Commands in this documentation use pnpm. Keep one package manager and its lockfile for an application.

```bash
node --version
pnpm --version
npm install -g @lsw-abpvue/cli
abpv --help
```

The generated frontend uses Vue 3 and Vue Router 4. Consumers normally use the versions in its manifest. When working on this repository itself, use its pinned TypeScript **6.0.3** and vue-tsc **3.3.9** rather than installing the latest TypeScript: TypeScript 7 is not supported by this toolchain.

A global CLI is convenient for creation; project-local `pnpm abpv` keeps later maintenance aligned with installed packages. To use a published prerelease, explicitly select its version or tag and keep runtime packages on that same release. See [compatibility](/release/compatibility).

## Backend tools and services

Install the .NET SDK required by your target ABP solution, and the official ABP CLI. The following installs the official tool if it is not already installed:

```bash
dotnet --info
dotnet tool install -g Volo.Abp.Studio.Cli
abp --version
```

For an existing tool installation, use its official update workflow. A machine can have multiple SDKs; verify the selected `dotnet` can run the tool and build the solution. A prerelease-only SDK installation may not satisfy its runtime requirements.

Supply the database provider selected during generation. Docker is optional; an existing compatible service also works. Separate authentication servers, Redis, SMTP and other services are needed only when your backend configuration uses them. Commercial backend generation and module installation require the corresponding official tool access and entitlement; Vue UI installation does not change that.

## Certificates and browser access

For a standard local HTTPS backend:

```bash
dotnet dev-certs https --trust
```

Open the API and authentication-server URLs directly once and resolve certificate errors. A CLI command's `--insecure` only affects its own metadata request; it cannot make the browser trust a certificate. Do not carry that development exception into production.

Choose a frontend port before creation. The origin allowed by CORS, runtime frontend base URL and exact OpenIddict redirect URLs must match. Ports 4200 and 5173 are different origins. Under a deployment subpath, origins still omit the path while callback URLs include it.

## Choose an entry point

| You have | Start here |
| --- | --- |
| No solution yet | [Create a solution](/guide/new-solution). |
| An ABP backend with or without another UI | [Use an existing solution](/guide/existing-solution). |
| A running remote backend, no local backend source | `new --no-backend --backend URL`, then synchronize client/CORS/localization manually. |
| An Angular UI to migrate incrementally | [Angular migration](/guide/angular-migration). |

Before continuing, confirm your package manager works, the backend's SDK is available, the database can be reached and your chosen URLs are free. You do not need the optional Books sample for module administration; it exists for the [BookStore tutorial](/tutorials/).
