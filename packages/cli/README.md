# @lsw-abpvue/cli

CLI for [Lsw.Abp.VueUI](https://github.com/realLiangshiwei/Lsw.Abp.VueUI), a Vue 3 UI for ABP Framework. The equivalent `abpv` and `abpvue` commands create/integrate frontends, generate business proxies and pages, and maintain application packages.

**[Complete CLI handbook](https://abpvue.liangshiwei.com/cli/)** · [中文手册](https://abpvue.liangshiwei.com/zh/cli/) · [Environment requirements](https://abpvue.liangshiwei.com/guide/prerequisites)

## Install and start

```bash
npm install -g @lsw-abpvue/cli
abpv --help
npx @lsw-abpvue/cli --help
```

The CLI itself requires Node 20 or newer; the generated Vite 8 frontend requires Node `^20.19.0 || >=22.12.0`. Backend creation also needs a compatible .NET SDK and the official ABP CLI. `abp` creates the backend; `abpv` adds Vue. Pro modules require an [ABP commercial subscription](https://abp.io/pricing) that includes the corresponding modules.

Create a solution:

```bash
abpv new Acme.MyApp -d mongodb
```

Follow [create a solution](https://abpvue.liangshiwei.com/guide/new-solution) to prepare the database, install backend web libraries, run DbMigrator and start both applications. For an existing solution, use [switch-ui](https://abpvue.liangshiwei.com/cli/#switch-ui) after reviewing its dry run.

## Commands

All options, defaults, overwrite rules and examples are maintained in the single handbook:

| Command | Purpose |
| --- | --- |
| [new](https://abpvue.liangshiwei.com/cli/#new) | Create backend/frontend or a frontend-only project. |
| [switch-ui](https://abpvue.liangshiwei.com/cli/#switch-ui) | Add Vue to an existing solution. |
| [proxy](https://abpvue.liangshiwei.com/cli/#proxy) | Generate, refresh or remove typed business API clients. |
| [generate](https://abpvue.liangshiwei.com/cli/#generate) | Generate an application-owned CRUD page. |
| [add-package / eject](https://abpvue.liangshiwei.com/cli/#add-package) | Release an installed package's source; npm installation is the package manager's job. |
| [create-lib](https://abpvue.liangshiwei.com/cli/#create-lib) | Scaffold a reusable module UI package. |
| [doctor](https://abpvue.liangshiwei.com/cli/#doctor) | Diagnose environment, metadata and backend configuration. |
| [update](https://abpvue.liangshiwei.com/cli/#update) | Update frontend package ranges and run registered migrations. |

Use `pnpm abpv` from a generated frontend to run its own installed version.

## Module selection

The template follows actual backend application/HTTP references. Account Pro, Identity Pro and SaaS replace their corresponding OSS UI registrations. Explicit `--modules` selections must include required blocks. Only selected Chat, File Management and CMS Kit Pro need the extra application texts; frontend-only generation emits manual integration files instead of writing a backend.

Read [module selection and localization](https://abpvue.liangshiwei.com/cli/#module-selection) before overriding the detected list. Installing or releasing a package does not register its routes, providers or shell hosts. See the [module catalog](https://abpvue.liangshiwei.com/modules/) for integration contracts.

## License

MIT
