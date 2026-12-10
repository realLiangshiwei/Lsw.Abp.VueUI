# API proxies and remote services

Generated proxies provide request methods, DTOs, enums and supported metadata for ABP application services. They use RestService while keeping endpoint paths and request types out of page code.

## Built-in module clients and application proxies

Module packages already ship services and DTOs under `/proxy`; use those for installed built-in modules:

```ts
import { inject } from '@lsw-abpvue/core';
import { IdentityUserService } from '@lsw-abpvue/identity/proxy';

const users = inject(IdentityUserService);
const readUsers = (signal: AbortSignal) => users.getList({
  skipCount: 0,
  maxResultCount: 10,
}, { signal });
```

Application-owned services belong in the application's generated `src/proxy` directory. Generate a separate copy of a built-in module only when you intentionally take ownership of that contract. Duplicate clients and moving their files casually make refresh and import identity harder to maintain.

## Metadata and generation inputs

The CLI reads `/api/abp/api-definition` to discover modules, controllers, HTTP methods, routes and types. Application configuration supplies supported object extensions and granted policy information. The backend must be running, expose the expected service and authorize any protected metadata request.

```bash
pnpm abpv proxy add --module app --root-namespace BookStore
pnpm abpv proxy refresh
```

Run from the frontend project. `BookStore` is this example's root namespace; use the namespace actually returned by your backend. `--insecure` is only for a deliberately untrusted local development certificate. Full command options and offline input flags belong to the [CLI manual](/cli/).

## Generated structure and recorded options

For a Books namespace the output can include `books/book.service.ts`, `models.ts`, a book-type enum/options file, validators and barrels. `generate-proxy.json` records selected modules, source options and generated paths so refresh/remove can reproduce or clean the owned files.

Root-namespace trimming changes directories, not endpoint URLs. Service/type names depend on metadata and collision resolution: inspect actual barrel exports rather than guessing them from a controller name. Keep generated records with the generated source when reviewing API changes. Handwritten helpers, UI labels and custom validators stay outside the generated directory.

For CLI metadata retrieval, the backend URL is selected from explicit `--url`, then the existing proxy record's `source.url`, then project inference (runtime JSON followed by supported VITE env files). Changing runtime JSON alone does not retarget refresh when a source URL is already recorded. Use an explicit URL and review the updated record when moving generation to another backend. Runtime proxy requests still choose their API from EnvironmentService; generation input and deployed request destination are separate decisions.

## Services, request options and API names

Resolve a service during setup/factory execution, then reuse it in handlers. Methods return Promises and accept an optional final request configuration for cancellation, explicit headers, API-name overrides and reporting behavior. The remote service name selects `environment.apis`; it is independent of the TypeScript namespace.

Generated request methods preserve path/query/body distinctions and encode route arguments. Do not pre-encode path parameters and then pass them to an already encoding proxy. Configure an isolated backend with its named API instead of editing generated method URLs. See [HTTP](/core/http) for result types, binary bodies and errors.

## DTOs, enums and validation metadata

DTOs retain optional and nullable transport semantics. Enum numbers travel to the API and option labels use backend localization keys. Supported annotation validators are generated separately for composition with application rules.

Compose inherited validator maps explicitly when needed. Available object-extension and policy metadata depends on the captured application configuration; the generation report records omissions from incomplete or anonymous input.

## A complete typed form

<<< ../examples/ProxyBookForm.vue

This example uses the tracked BookStore contract with name/type/publishDate/price. In your application, point its imports to the generated proxy and retain required fields such as authorId in the Authors/Books template.

The form combines generated validators with a price limit, sends enum numbers and narrows required nullable controls before constructing the DTO. Failed saves preserve values and server errors.

## Evolve and refresh the contract

Change and run the backend, refresh the recorded proxy inputs, then review generated differences and update consumers. Keep handwritten helpers outside generated directories.

Page generation is separate: using force replaces the whole generated page, including custom edits. Proxy refresh updates the recorded proxy files. See [generation](/cli/#generate) and [compatibility](/release/compatibility).

## Offline generation

Saved API-definition and application-configuration responses provide a reproducible offline source. Keep their backend versions aligned and include the authorized metadata the output needs. The generation report explains unavailable policy/validation metadata.

See the [CLI manual](/cli/) for offline input flags and [troubleshooting](/guide/troubleshooting) for metadata or request failures.
