# Project structure

A generated solution separates backend ownership, application code, generated clients and installed framework packages. Knowing which layer owns a file helps you choose the smallest durable change: configure a module, extend a page, or take ownership of released source. This article describes the standard application; [module development](/development/module-development) covers reusable packages.

## Solution and frontend roots

```text
Acme.BookStore/
├── aspnet-core/
│   ├── src/
│   └── test/
└── vue/
    ├── src/
    │   ├── main.ts
    │   ├── startup.ts
    │   ├── env.ts
    │   ├── routes.ts
    │   ├── pages/
    │   └── proxy/
    ├── public/dynamic-env.json
    ├── abp-auto-imports.ts
    ├── vite.config.ts
    └── package.json
```

A full solution places the Vue application in `vue/` beside the backend. A frontend-only `new --no-backend` places frontend files directly in the selected output directory. Run frontend commands from the directory containing its package.json, not from the backend solution root.

The ordinary application includes its welcome page and selected module UIs. Books and authors are sample application features enabled by `--sample-crud`; their presence is not a prerequisite for framework services. See [CLI](/cli/) for command variants.

## Application-owned files

| Location | Responsibility | Typical change |
| --- | --- | --- |
| `src/main.ts` | Assemble providers, router, theme and application creation | Select/configure installed capabilities |
| `src/startup.ts` | Template startup failure state and presentation support | Adapt the host's startup feedback |
| `src/env.ts` | Built-in environment defaults and development adaptation | Set application defaults |
| `public/dynamic-env.json` | Public deployment-time configuration | Point a built artifact at deployed services |
| `src/routes.ts` | Application routes and navigation metadata | Add business pages and policy requirements |
| `src/pages/` | Application Vue screens | Implement business workflows |
| `src/proxy/` | Generated application contracts | Regenerate after backend contract changes |
| `abp-auto-imports.ts` | Build-time API/component import preset | Add deliberate application-wide import shortcuts |
| `vite.config.ts` | Build plugins, development proxy and source resolution | Adapt development/build behavior |

The template's exact provider list depends on selected modules. Read [startup](/development/startup) before moving initialization or plugin installation. Put feature-specific state next to the feature, shared application state in a service, and secrets on the server.

## Installed module entry points

Module packages separate lightweight `/config` registration, typed `/proxy` clients and the main UI entry. Startup can register policies, menus and configuration without eagerly importing every page. `lazyRoutes` loads the UI when navigation requires it.

Built-in module proxies belong to their packages; application proxies belong in `src/proxy/`. Import public entries such as `@lsw-abpvue/identity/config`, not a package's internal source path. Package availability does not itself register a route, an initializer or a theme implementation. Keep the selected module's config provider, lazy route and required CSS consistent.

Business modules consume theme contracts and must not depend on a concrete theme. Peer dependencies keep a single physical instance of token-defining packages. See [packages](/concepts/packages) and [themes](/concepts/themes).

## Generated contracts and source ownership

Treat `src/proxy` as generator-owned code. Add orchestration and adapters beside it rather than hand-editing generated DTOs. A backend contract change is completed by regenerating and then compiling the consuming application; changing a TypeScript interface alone cannot change a server response.

Releasing a package with `add-package --with-source-code` gives the application a local source copy and the corresponding resolution configuration. Those files are application-maintained after release. Inspect TypeScript paths, Vite aliases and dependency deduplication together when debugging which copy is loaded. A local file change has no effect if the build still resolves the installed package.

For ordinary customization, prefer provider options, public extensions and component replacement before taking ownership of all implementation files. These mechanisms have different maintenance costs; [source code](/guide/source-code) and [extensions](/concepts/extensions) explain the boundaries.

## Frontend and backend responsibilities

Backend modules supply business contracts, policy grants, effective settings/features and resources. Module UI packages consume those contracts through ABP and business endpoints.

The CLI prepares additional backend localization only for selected modules. Merge those inputs with the backend helper; public UI culture files are configured separately. See [localization](/concepts/localization) and [backend integration](/guide/backend).
