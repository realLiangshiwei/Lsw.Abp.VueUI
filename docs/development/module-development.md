# Design a module UI

A reusable module UI is a package consumed by applications with different themes, routes and extension requirements. Its public design includes configuration, proxies, component keys, pages and customization contracts. A working page alone is not a complete module integration contract.

This topic starts with creating, building and integrating a package, then explains its public contracts and assembly. The [CLI handbook](/cli/#create-lib) lists generation options.

## Create and connect a package

Run from an existing ABP solution root. This example places the module in `packages/blogging` and uses the sibling `vue/` directory as its host frontend:

```bash
abpv create-lib Blogging --package @acme/blogging-vue --target packages/blogging
cd packages/blogging
pnpm install
pnpm build
```

The scaffold starts with `/api/blogging` and the `Blogging.Blogging` policy. Adapt its proxy, fields, policies and localization to the backend contract described below, then rebuild. The CLI does not create the corresponding backend module.

Still in `packages/blogging`, pack the build and install its archive into the host:

```bash
pnpm pack --pack-destination ../../artifacts/blogging
cd ../../vue
pnpm add ../artifacts/blogging/acme-blogging-vue-*.tgz
```

This uses the single archive in the newly created directory. If that directory already contains several builds, install the exact filename printed by `pnpm pack`. The current CLI supplies the package version, so no fixed version is assumed. The archive contains the three built public entries; the host does not need source aliases for the library.

In the host's `src/main.ts`, import the config and add `bloggingConfig` to the existing `createAbpApp` providers array, keeping Core, router, OAuth, theme and other module registrations:

```ts
import { provideBloggingConfig } from '@acme/blogging-vue/config';

const bloggingConfig = provideBloggingConfig();
```

In the host's `src/routes.ts`, create the route and add `bloggingRoute` to the existing routes array:

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';

const bloggingRoute = lazyRoutes('/blogging', () =>
  import('@acme/blogging-vue').then(module => module.createBloggingRoutes()),
);
```

Config registers the menu; the route registration loads the page. Both are needed. With the corresponding backend policies and texts in place, run the host's `pnpm typecheck`, `pnpm build` and development server, then open `/blogging` as a user granted `Blogging.Blogging`. The remaining sections explain the package and page contracts behind this integration.

## Separate entry points by responsibility

| Entry                       | Responsibility                                                                         | Consumer                                                 |
| --------------------------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Root                        | Pages, route factory, public component keys and page options.                          | Lazy route loading and page customization.               |
| `/config`                   | Lightweight menu/provider configuration, policy/route names and business event tokens. | Application startup without eagerly loading pages.       |
| `/proxy`                    | Generated DTOs, services, enums and validators.                                        | Module implementation and typed application integration. |
| `/style.css`, when provided | Module-specific layout styles.                                                         | Explicit application style import.                       |

Keep configuration imports lightweight: do not make importing a policy constant pull every page and a concrete theme into startup. Public events belong to the owning module's shared entry, so producers and subscribers import the same token identity.

Generated root/config/proxy declarations must resolve for a consumer outside the workspace. Test the packed archive rather than assuming a workspace alias proves publication works.

## Define the backend contract first

Record which backend module/version supplies the endpoints, which remote-service name selects its base URL, which policies authorize each operation, and which resource provides visible text. Generate proxies from that metadata. Preserve nullable/optional DTO semantics and send the backend's concurrency/extra-property values on updates when required.

The scaffold endpoint and policies are teaching defaults. `create-lib` cannot infer a production module from an arbitrary name. Change its starter model, query shape, commands, errors and permissions together, then verify real requests. A hidden button does not secure an endpoint, and frontend validation does not replace backend rules.

## Design registration and routing

A host registers the module's lightweight provider during startup and loads its routes through a factory. The factory accepts the supported page contributor maps and creates the page's scoped configuration. Define a stable default route prefix; permit mounting under another prefix only if the implementation supports it consistently.

Separate menu visibility from route authorization. A route can be reachable directly without a menu entry, and a menu group can contain children with different policies. Use the framework's [routing contract](/concepts/routes-and-menu) instead of duplicating a second navigation store inside the theme.

Adding a package with a package manager does not register providers, routes, global hosts or styles. Document all four explicitly. If a module uses a drawer, entity-history host or settings tab, state where it is mounted and how it is disposed.

## How a module page is assembled

The library scaffold makes the runtime sequence explicit. These files are part of the same contract, rather than independent examples to register repeatedly:

| File or API                                    | What happens and when                                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `config/src/providers/*-config.provider.ts`    | Startup registers menu metadata without loading page components.                                |
| `src/routes.ts` / `createXxxRoutes(options)`   | Lazy import creates route records carrying the host's contributor options.                      |
| Route `meta.providers` / `provideXxx(options)` | Stores contributor maps in the module route injector.                                           |
| `beforeEnter` / `withResolvers()`              | Runs the extension resolver in the matched route's injection context before rendering.          |
| `src/resolvers/extensions.resolver.ts`         | Combines module defaults, mapped backend properties and application contributors in that order. |
| `AbpReplaceableRouteContainer`                 | Chooses the registered replacement or `defaultComponent` using the stable component key.        |
| Page / `useRecordEditor` providers             | Creates record editing state and supplies the page-command token used by actions.               |

The following is the actual **unrendered library template**. `create-lib` substitutes `Sample` and the template package name with the chosen module/package. Read it to understand assembly; do not import the private template package into an application:

<<< ../../templates/lib/src/routes.ts

The parent `AbpRouterOutlet` establishes the injector bridge for nested routes. Authentication is on the parent; the child declares its page policy and replacement. Neither the replaceable container nor the route provider implements create/edit/delete: those commands exist in the mounted page.

The resolver obtains the current injector and `ExtensionsService`, reads the contributor option tokens and maps backend `objectExtensions` using the backend entity name. `mergeWithDefaultProps` combines defaults, mapped properties and application callbacks for columns/create/edit; `mergeWithDefaultActions` combines default/application row and toolbar actions. These helpers replace the assembled contributor list, so entering the route again does not append a second copy. Do not call `addContributor` on every navigation without an equivalent ownership/reset strategy.

A default row action resolves a page-command token such as `SAMPLE_PAGE` through `data.getInjected`, then invokes `edit(record)`. The page provides that token through `useRecordEditor` and has access to its live query/editor. An arbitrary replacement must either render the original page or supply the required command contract itself. Replacing only the visual container does not supply those commands. This is why host contributor options, route scope and mounted page context are all needed for one action to work.

## Choose deliberate extension contracts

A reusable CRUD page can publish entity properties, entity actions, toolbar actions, create fields and edit fields. Only publish maps the actual page consumes. A report, a chat conversation or a template editor may need a different, narrower contract; copying five unused maps makes a misleading API.

Choose stable replacement values such as `YourModule.ItemsComponent`. Preserve documented keys across releases, and use the expected page command/record context when a replacement reuses default actions. Contributor callbacks execute later than application setup; resolve needed dependencies from their provided extension context rather than calling `inject()` after an await or in an unrelated event callback.

Defaults and application contributors must combine deterministically. Document insertion/replacement order, missing-anchor behavior, policies, visibility and disabled state. Distinguish backend object-extension mapping from arbitrary application form fields. See [extension behavior](/customization/extension-behavior) and [object extensions](/customization/object-extensions).

## Keep implementation theme-independent

Import controls from `theme-shared` contracts, and table/extension helpers from `components`. Do not depend on `theme-basic` in a business module. `theme-shared` itself only depends on Core; a UI library belongs to its concrete theme. Shared framework and module dependencies should be peers so a host supplies one instance of each token-owning package.

Keep requests and state inside service/component lifetimes. Cancel obsolete queries, retain user input on recoverable write failures, and clear state when tenant/user context changes. Publish an event after a confirmed business change when independent widgets need to refresh; do not use an event for a workflow that must be awaited.

## Publish JavaScript and declarations together

Each public entry needs both its runtime and declaration file. The generated package uses this shape:

```json
{
  "exports": {
    ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" },
    "./config": { "types": "./dist/config/index.d.ts", "import": "./dist/config/index.js" },
    "./proxy": { "types": "./dist/proxy/index.d.ts", "import": "./dist/proxy/index.js" }
  }
}
```

Vite builds the runtime entries and `vue-tsc` emits declarations for the root, `config` and `proxy`. The scaffold rewrites Vue imports in the declarations so they resolve in the packaged files. Keep this step when adapting the build.

Publish `dist`. To support [copying package source into a project](/guide/source-code), include the corresponding `src`, `config/src` and `proxy/src` directories. Check that imports resolve outside the workspace and every public export points to a file in the package.

Shared packages belong in `peerDependencies`; local development can also list workspace devDependencies. Pack with the chosen package manager so workspace ranges are converted for publication. Install the resulting archive in a consumer that does not inherit your monorepo aliases, then typecheck all entries. A successful package build cannot detect a missing export target inside an archive that was never inspected.

## Verify the integration boundary

Build and typecheck the package, then pack and install it into a separate consumer. Confirm imports from root/config/proxy and styles, a single shared injector/token instance, lazy routes, real backend CRUD and supported contributor/replacement behavior. If you support copying package source, build the application again after installing direct dependencies and configuring the aliases.

Document backend prerequisites, registration, actual capabilities, permissions/features, extension keys/options and limits. Include one complete host example and specific failure diagnostics. These become the contract future applications rely on when the module evolves.
