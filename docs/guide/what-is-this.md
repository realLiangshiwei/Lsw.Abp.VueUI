# Introduction

Lsw.Abp.VueUI is a Vue 3 frontend for ABP Framework. It provides shared client infrastructure, a Bootstrap theme, application module UIs and a CLI under the `@lsw-abpvue/*` npm scope.

Choose it when you want to use ABP's backend conventions while building the frontend with Composition API, Vue Router, promises, refs and scoped slots. It follows the capabilities and public extension names of the official Angular UI, with Vue-native implementation and lifecycle behavior.

## What the frontend provides

| Area | Included capabilities |
| --- | --- |
| Client infrastructure | Configuration, localization, authorization, current user, tenancy, HTTP, typed proxies, settings and features. |
| Application UI | Forms, list queries, modal editors, feedback, navigation and reusable components. |
| Application modules | Six OSS/common families and eleven adapters for commercial backend modules, with module-specific pages and extension contracts. |
| Themes | Basic Theme, responsive navigation, light/dark appearance and RTL; a theme contract for alternative implementations. |
| Tooling | Solution creation/integration, proxies, ordinary business pages, reusable module scaffolding, diagnostics, source release and updates. |

[Application modules](/modules/) lists all 17 families, their backend requirements and replacement relationships. Pro in a package name identifies a commercial-backend adapter; the Vue UI packages themselves use MIT. A frontend package does not provide a backend module or its license.

## How the backend and frontend fit together

The frontend consumes the framework endpoints already exposed by ABP: application configuration, localization, API definition and tenant lookup, plus each installed module's business endpoints. An additional Vue-specific server framework is not needed.

The integration still has configuration work: API/authentication URLs, CORS origins, OpenIddict client and seeded redirect URLs must agree. Some module interfaces also require supplemental application localization keys; the template adds them **only for the selected Chat, File Management and CMS Kit Pro modules**. The [CLI guide](/cli/#module-selection) explains automated and manual integration.

## Application pages and reusable module pages

Write application-specific pages as ordinary Vue components. Their columns, controls, requests and CRUD methods can live directly in the page. The page generator gives you this editable starting point.

Reusable module pages publish stable configuration and extension points so a consuming application can change them without forking the package. Contributors, component replacement and local source release are different levels of ownership. Start with [page extensions](/concepts/extensions) before choosing a broad replacement.

## How to use the documentation

[Get started](/guide/prerequisites) explains the environment, creation and integration choices. The [BookStore tutorial](/tutorials/) builds a complete book-management page from scratch. [Framework topics](/framework/) explain concepts, usage, default behavior, interactions and boundaries independently of a tutorial. [Module guides](/modules/) describe each ready-made UI, and [components](/components/) combine usage examples with source-derived contracts. All CLI commands are in [one handbook](/cli/).
