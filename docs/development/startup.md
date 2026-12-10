# Application startup

Startup builds the service container, restores the browser session and obtains the backend description before ordinary application pages render. The ordering is part of the application contract: permissions, tenant context, culture and user identity must describe the same session.

## The host and its providers

A generated application already contains a complete host. The following explicit-import example illustrates the boundary; it uses the existing example App and routes rather than replacing a generated host wholesale.

<<< ../examples/startup.ts

<<< ../examples/App.vue

<<< ../examples/routes.ts

Core owns framework services, the router owns navigation integration, OAuth provides authentication, the theme supplies component/layout implementations, and module config providers register navigation and settings. Install a theme before rendering its contract components. Configuration entry points are lightweight; lazy UI routes load the page implementation later.

## Startup sequence

1. Resolve the deployment environment and create the Vue app/root injector.
2. Provide the injector to Vue and run the optional `createAbpApp` setup callback.
3. Execute application initializers serially. Core restores session language/tenant, resolves URL tenancy, initializes authentication, then loads application configuration and culture texts.
4. Validate the restored authentication state and reconcile the effective tenant/culture.
5. Run application setup hooks, including router/theme/global properties installation.
6. Return the host; the caller invokes `mount`.

This order prevents an authenticated route or menu from using anonymous/other-tenant policies. A custom initializer must return its Promise when startup depends on the result; fire-and-forget work cannot delay mounting.

## Register application work

Use `provideAppInitializer` for ordered service work and `provideAppSetup` for integrations that need the Vue app. Both may return Promises, but resolve injected dependencies synchronously before awaiting. The `setup(app, injector)` option runs before initializers; use it only for prerequisites that must already exist then. `provideAppSetup` runs after them.

Provider order has two meanings: a later ordinary provider replaces an earlier one, while multi providers such as initializers append. Register intentional navigation/service overrides after defaults. Setting Management must precede contributions that need its tab registry, including Feature Management and selected PRO settings.

## Skipping built-in initialization

```ts
import { provideAbpCore, withOptions } from '@lsw-abpvue/core';

const core = provideAbpCore(withOptions({
  environment,
  skipGetAppConfiguration: false,
  skipInitAuthService: false,
}));
```

Both options default to false. `skipGetAppConfiguration` means the host takes ownership of providing current configuration; it does not create authenticated policies automatically. `skipInitAuthService` leaves authentication initialization to the host; registering OAuth alone is not an instruction to initialize twice. These are integration/testing escape hatches, not fixes for an unreachable backend. A missing configuration can make menus empty and permissions false even when a page mounts.

## Failure handling and retry

A rejected initializer rejects createAbpApp unless an initialization error handler is registered. provideAppInitErrorHandler lets later initializers run so the host can show startup failure UI.

The template retains the error and offers retry. Keep that path when customizing the host, and retry the existing initialization flow. [Troubleshooting](/guide/troubleshooting) covers failed environment, tenancy, authentication and configuration stages.

## Unmounting and extensions

createAbpApp destroys its root injector when the Vue app unmounts. Use onServiceDestroy for service cleanup and Vue scope disposal for component work.

Host plugins, module config providers and page-local state retain those respective owners. See [DI](/concepts/dependency-injection) and [project structure](/development/structure).
