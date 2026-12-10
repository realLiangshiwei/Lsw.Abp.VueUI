# Dependency injection

The ABP Vue injector connects services, configuration values and replaceable behavior across package boundaries. It is a typed service container carried through the Vue tree. You use ordinary functions and explicit providers; no decorators or constructor metadata are required.

This article describes the container itself. A generated application already installs its root injector. Read [application startup](/development/startup) for the complete host and [module development](/development/module-development) for packaging a reusable module.

## Tokens, services and injectors

A token identifies a value; a provider describes how to obtain it; an injector owns providers and caches resolved instances. `InjectionToken<T>` carries the value type, and `ServiceOf<typeof SomeService>` extracts it. `defineToken<T>` creates an abstract contract or configuration token. `defineService(name, factory)` creates a token with a default factory.

Identity is the token's Symbol, not its description or TypeScript interface. Define and export a token once, then import that exact token. Two calls with the same description are unrelated. This also explains why reusable packages use peer dependencies: two physical copies of Core would contain different tokens.

## Define and resolve a service

This complete module defines a counter with read-only computed state and an explicit mutation method. Add `documentationCounterProviders` to the application's providers, then obtain `DocumentationCounter` with Core's `inject` during component setup.

<<< ../examples/foundation-injection.ts

The factory runs lazily. Calling a method later does not require an injection context because it uses captured dependencies. Keep requests, timers and subscriptions out of construction; expose an `init` or explicit operation when work must begin. A composable can wrap injection, but a function named `useSomething` does not create a new instance by itself.

## Provider forms and registration order

| Form | Meaning |
| --- | --- |
| `useValue` | Return the supplied object or primitive; no clone is made |
| `useFactory` | Run a zero-argument factory in the owning injector's context |
| `useClass` | Call a zero-argument constructor in that context |
| `useExisting` | Resolve another token and reuse its value |

```ts
import { defineToken, inject } from '@lsw-abpvue/core';

interface Greeting { text(): string }
const GREETING = defineToken<Greeting>('GREETING');
const PREFIX = defineToken<string>('PREFIX');
class GreetingService implements Greeting {
  private readonly prefix = inject(PREFIX);
  text() { return `${this.prefix}!`; }
}
const providers = [
  { provide: PREFIX, useValue: 'Hello' },
  { provide: GREETING, useClass: GreetingService },
];
```

Factories and class bodies may call `inject`. Constructor parameters are not inspected. `useExisting` is an alias, whereas registering the same class for two tokens constructs two independently cached instances. For ordinary providers of the same token in one injector, the last registration wins. Register an intentional replacement after a package's defaults. `makeEnvironmentProviders` groups application registrations; `provideXxx` functions and their `withXxx` features belong in host setup, rather than being treated as arbitrary page-local configuration.

## Resolution and instance lifetime

Resolution first checks this injector's cached instance, then its provider, then its parent. When the chain reaches a root with no explicit provider, the token's default factory is evaluated there. Missing tokens without a default throw; an explicit provider can replace a default factory.

An explicit provider is cached by the injector that owns it. A default `defineService` instance is cached at the root, even when first requested from a child. Its dependencies therefore resolve at the root. Overriding only a dependency in a child does not reconstruct an already root-owned service. Override the service itself with a child factory when a genuinely local service is required.

`demonstrateCounterScopes()` above returns `sharedRootInstance: true` and `rootLabel: 'Books: 0'`: the child's `Orders` value does not change the root counter. There is no built-in transient/per-request lifetime keyword. Lifetime follows provider ownership and explicit injector creation.

## Component and route scopes

Call `provideAbp` synchronously in setup to create an injector for that component and its descendants:

```ts
import { inject, provideAbp } from '@lsw-abpvue/core';
import { DOCUMENTATION_PREFIX } from './foundation-injection';

const pageInjector = provideAbp([
  { provide: DOCUMENTATION_PREFIX, useValue: 'Page' },
]);
const prefix = inject(DOCUMENTATION_PREFIX); // 'Page'
const prefixLater = () => pageInjector.get(DOCUMENTATION_PREFIX);
```

Core's `inject` in the same setup sees this component injector after `provideAbp` has registered it. Vue's native `inject` follows Vue's own provide/inject rules; do not substitute it for Core injection. In the template auto-import preset, Core injection is named `injectAbp` to make that distinction visible.

Routes may declare `meta.providers`. `withResolvers` resolves work in the matching route injector; `AbpRouterOutlet` provides that injector to child route components. Built-in modules place this outlet on their parent route. `AbpDynamicLayout` only selects and renders a layout; it does not bridge route injectors.

For an application route with local providers, place its page under an `AbpRouterOutlet` parent as shown in [route scopes](/concepts/routes-and-menu). Route records can reuse their injector while their outlet remains active; navigating does not always create a fresh service instance.

## Synchronous injection context

Injection works in service factories, component setup, application initializers and explicit contexts. The context is a synchronous execution boundary, not async-local storage.

```ts
import { createInjector, defineToken, inject, runInInjectionContext } from '@lsw-abpvue/core';

const COUNT = defineToken<number>('COUNT');
const injector = createInjector([{ provide: COUNT, useValue: 3 }]);
const value = runInInjectionContext(injector, () => inject(COUNT));
const readLater = () => injector.get(COUNT);
// Destroy the manually owned injector after all callers have finished.
injector.destroy();
```

Resolve dependencies before the first `await`. Wrapping an async callback in `runInInjectionContext` does not extend the context past its first suspension. For later callbacks, keep the service or the returned injector and call `get` while it is alive. Extension callbacks expose `data.getInjected` for their own module/page context. Do not enter an arbitrary root context when you need a page-local override.

## Optional dependencies and multi providers

`inject(TOKEN, { optional: true })` returns `null` when no provider/default exists; it still requires an injection context. `injector.get(TOKEN, fallback)` uses the explicitly supplied fallback. Optional lookup does not hide a circular dependency or failure thrown by a real factory.

Multi tokens represent arrays, with each `multi: true` provider contributing one element:

```ts
import { createInjector, defineToken } from '@lsw-abpvue/core';

const TAGS = defineToken<string[]>('TAGS', { multi: true });
const root = createInjector([{ provide: TAGS, useValue: 'root', multi: true }]);
const child = createInjector([{ provide: TAGS, useValue: 'page', multi: true }], root);
const tags = child.get(TAGS); // ['root', 'page']
child.destroy();
root.destroy();
```

Parent elements come first, followed by local registration order. Token and provider multi flags must agree or construction throws `MultiProviderMismatchError`. A multi token without a provider does not automatically mean an empty array; request an explicit fallback where absence is valid. Do not mutate an injected collection to register new behavior: registration is performed through providers or the owning service's public API.

## Initialization and disposal

Register asynchronous startup work with `provideAppInitializer`; initializers run serially in registration order and are awaited. Register Vue plugins/global integrations with `provideAppSetup`, which runs after initialization and before mounting. Provider evaluation itself remains synchronous; an async factory would produce a Promise value rather than an automatically awaited service.

`onServiceDestroy` registers synchronous cleanup on the current injector. Hooks run in reverse registration order. Stop subscriptions/timers and abort owned work; keep cleanup idempotent and avoid throwing. Component injectors are disposed with the component, and `createAbpApp` destroys the root on app unmount. A manually created injector must be destroyed by its owner. Destroying a manually owned parent does not replace explicit ownership/cleanup of manually created children.

## Testing and server boundaries

Use `createInjector` in tests to supply controlled values without mounting an application. Test both the public service behavior and the scope whose override matters. Always destroy test injectors so observers do not leak into later cases.

Each application or server request needs its own root when identity/environment differ. A token can be module-level because it is immutable identity; mutable state belongs inside the factory, not in a module-level variable. Platform services provide browser-safe primitives, but the generated host is a client SPA, not an SSR integration. Read [platform boundaries](/utilities/platform) before designing a request-scoped server host.

## Diagnose resolution failures

| Failure | Check |
| --- | --- |
| `NullInjectorError` | Exact token import, owner package's provider and resolution path |
| `OutsideInjectionContextError` | Setup/factory timing, an `await`, or an event callback injecting again |
| `CircularDependencyError` | The complete reported dependency path; separate initialization from construction |
| `MultiProviderMismatchError` | Both token and every provider's multi flag |
| `InjectorDestroyedError` | An escaped callback using a disposed page/test injector |
| Override seems ignored | Provider owner, root-default caching, registration order, duplicate package instances |

Changing a provider list does not mutate instances already captured by consumers. Configure replacements before first resolution. For UI changes, also distinguish service replacement from [component replacement](/customization/replacement): they are separate registries and contracts.
