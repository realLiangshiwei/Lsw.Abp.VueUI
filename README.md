# Lsw.Abp.VueUI

[English](README.md) | [简体中文](README.zh-CN.md)

[![npm](https://img.shields.io/npm/v/%40lsw-abpvue%2Fcli?style=flat-square)](https://www.npmjs.com/package/@lsw-abpvue/cli) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)

**Lsw.Abp.VueUI** provides a Vue 3 frontend for applications built with the [ABP Framework](https://abp.io/), including authentication, application modules, a Bootstrap theme and a CLI.

[Documentation](https://abpvue.liangshiwei.com/) · [Get started](https://abpvue.liangshiwei.com/guide/new-solution) · [BookStore tutorial](https://abpvue.liangshiwei.com/tutorials/) · [CLI handbook](https://abpvue.liangshiwei.com/cli/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/public/images/modules/identity-users-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/public/images/modules/identity-users.png">
  <img alt="Lsw.Abp.VueUI identity management interface" src="docs/public/images/modules/identity-users.png" width="720">
</picture>

## Features

- **Native ABP experience**: Integrated authentication, permissions, multi-tenancy, localization, settings and feature management, using the backend's DTOs, permission expressions and localization keys.
- **Vue development**: Vue 3, TypeScript, Composition API, Vue Router and scoped slots. Typed API proxies return promises, and the application template supports automatic imports of components and APIs on demand.
- **Extensible module UIs**: Customize table columns, actions and form fields in built-in modules, or replace entire pages with Vue components.
- **Themes and branding**: The Bootstrap-based Basic Theme supports light and dark modes, responsive layouts and RTL. Customize branding, navigation and layouts, or build your own theme using the shared UI contracts.
- **CLI tooling**: Create complete solutions, add Vue UI to existing ABP projects, generate API proxies and CRUD pages, create module packages and extract package source code.

## Getting started

Install Node.js 22.12 or newer, pnpm and the .NET SDK required by your target ABP version. The example below uses MongoDB. See [prerequisites](https://abpvue.liangshiwei.com/guide/prerequisites) for the full tool requirements.

Install the official ABP CLI and this project's CLI. Skip any tools you already have:

```bash
dotnet tool install -g Volo.Abp.Studio.Cli
npm install -g @lsw-abpvue/cli
```

### Create a project

Create an ABP backend and a Vue frontend:

```bash
abpv new Acme.MyApp -d mongodb
```

`abpv` creates the backend through the official ABP CLI's `no-ui` template, then adds a Vue frontend. The directory structure follows ABP's Angular solutions, with `vue/` as the frontend directory:

```text
Acme.MyApp/
├── aspnet-core/
│   ├── src/     # ABP backend projects
│   └── test/    # Backend tests
└── vue/         # Vue frontend
```

Follow [Create a solution](https://abpvue.liangshiwei.com/guide/new-solution#start-backend) to prepare MongoDB, install backend static assets, initialize the database and start the backend. Then start Vue in another terminal:

```bash
cd Acme.MyApp/vue
pnpm dev
```

Open the address shown in the terminal to access the application. The [BookStore tutorial](https://abpvue.liangshiwei.com/tutorials/) takes you through building a book list, create and edit forms, permissions and localization to complete a business feature.

### Use an existing project

From the root of an existing ABP solution, preview the changes, then add the Vue frontend:

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
abpv switch-ui --mode keep --port 5173
```

`--mode keep` preserves the existing UI directory. See [Existing solutions](https://abpvue.liangshiwei.com/guide/existing-solution) for backend configuration and startup steps. For converting Angular business pages, see the [migration guide](https://abpvue.liangshiwei.com/guide/angular-migration).

## Application modules

Module UIs provide pages, dialogs and extension points built on the APIs, permissions and localization resources of their ABP backend modules. All npm packages use the `@lsw-abpvue/*` scope.

### Open-source and shared modules

| Module | Capabilities |
| --- | --- |
| [Account](https://abpvue.liangshiwei.com/modules/account) | Login, registration, password recovery, profile and password changes |
| [Identity](https://abpvue.liangshiwei.com/modules/identity) | Users, roles and permission assignments |
| [Tenant Management](https://abpvue.liangshiwei.com/modules/tenant-management) | Tenants, connection strings and tenant features |
| [Permission Management](https://abpvue.liangshiwei.com/modules/permission-management) | Browse permissions by group and manage user and role grants |
| [Feature Management](https://abpvue.liangshiwei.com/modules/feature-management) | Feature groups, value editing and validation |
| [Setting Management](https://abpvue.liangshiwei.com/modules/setting-management) | Setting categories, email configuration and module setting extensions |

### Pro modules

These modules require an [ABP commercial subscription](https://abp.io/pricing) that includes the corresponding modules, with those commercial modules installed in the backend.

| Module | Capabilities |
| --- | --- |
| [Account Pro](https://abpvue.liangshiwei.com/modules/account-pro) | Account pages, 2FA, linked accounts, personal security logs and account settings |
| [Identity Pro](https://abpvue.liangshiwei.com/modules/identity-pro) | Users, roles, organization units, claim types, security logs, sessions, import and export |
| [SaaS](https://abpvue.liangshiwei.com/modules/saas) | Tenants, editions, feature assignments and tenant administration |
| [Audit Logging](https://abpvue.liangshiwei.com/modules/audit-logging) | Request audits, operation details and entity change history |
| [Language Management](https://abpvue.liangshiwei.com/modules/language-management) | Languages and localization text editing |
| [Text Template Management](https://abpvue.liangshiwei.com/modules/text-template-management) | Template content editing, localization and restoring default content |
| [OpenIddict Pro](https://abpvue.liangshiwei.com/modules/openiddict-pro) | Client applications, authorization flows, callback URLs and scopes |
| [GDPR](https://abpvue.liangshiwei.com/modules/gdpr) | Personal data requests, downloads and cookie consent |
| [Chat](https://abpvue.liangshiwei.com/modules/chat) | Contacts, conversations, real-time messages and unread notifications |
| [File Management](https://abpvue.liangshiwei.com/modules/file-management) | Directory navigation, file uploads and downloads, sharing and resource permissions |
| [CMS Kit Pro](https://abpvue.liangshiwei.com/modules/cms-kit-pro) | Newsletters, polls, FAQ, page feedback and URL forwarding |

Choose Account or Account Pro, Identity or Identity Pro, and Tenant Management or SaaS to match your backend. See the [module documentation](https://abpvue.liangshiwei.com/modules/) for integration, routes and keys, permissions and configuration, and customization examples.

## `abpv` CLI

Both `abpv` and `abpvue` invoke the same CLI.

| Command | Purpose |
| --- | --- |
| `new` | Create an ABP backend and Vue frontend |
| `switch-ui` | Add Vue to an existing solution |
| `proxy` | Generate typed services, DTOs, validators and permission names |
| `generate` | Generate CRUD pages from backend business APIs |
| `add-package` | Extract an installed package's source code into the project |
| `create-lib` | Create a reusable module UI package |
| `doctor` | Diagnose environment, backend and authentication configuration |
| `update` | Update frontend dependency versions and run migrations |

See the [CLI handbook](https://abpvue.liangshiwei.com/cli/) for all commands, options and examples.

## Development and customization

| What you want to do | Documentation |
| --- | --- |
| Build a complete business feature | [BookStore tutorial](https://abpvue.liangshiwei.com/tutorials/) |
| Understand configuration, authentication and dependency injection | [Framework topics](https://abpvue.liangshiwei.com/framework/) |
| Use tables, forms, modals and other components | [Component guides](https://abpvue.liangshiwei.com/components/) |
| Customize module pages and extension fields | [Extension system](https://abpvue.liangshiwei.com/concepts/extensions) |
| Customize the application or build a theme | [Customize Basic Theme](https://abpvue.liangshiwei.com/customization/basic-theme) · [Create a theme](https://abpvue.liangshiwei.com/customization/create-theme) |

Report bugs or suggest improvements through [GitHub Issues](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/issues). Code contributions are also welcome; start with the [source code guide](https://abpvue.liangshiwei.com/guide/source-code) and the [Playground](playground/).

## License

Lsw.Abp.VueUI is released under the [MIT License](LICENSE).
