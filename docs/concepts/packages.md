# Package layout

Import the entry for the code you need: startup configuration, lazy pages or typed HTTP clients. Framework packages share their dependencies through peers.

## Public entries

| Entry | Contains |
| --- | --- |
| @lsw-abpvue/identity/config | Startup/menu configuration |
| @lsw-abpvue/identity | Routes, pages and extension contracts |
| @lsw-abpvue/identity/proxy | Services and DTOs |
| /common, where exported | Lightweight shared tokens/models |

Config can register lazy settings components while pages load on navigation. Create-lib uses the same entry structure for a new module.

## Dependency layers

| Layer | Role |
| --- | --- |
| utils / core | Utilities, DI and framework state |
| oauth | Authentication integration |
| theme-shared | UI/service contracts, dependent on Core |
| components | Tables, forms and extension composition |
| theme-basic | Concrete controls, layouts and visual dependencies |
| Business modules | Module routes, pages, config and proxies |

Modules import shared UI contracts; a theme owns its UI library. The pure core/object-extensions mapping entry is shared by runtime controls and CLI diagnostics.

## Build a reusable package

Keep sibling framework packages as peer dependencies so the host resolves one instance of each Symbol-based token. Packages publish ESM, declarations and exported styles. Test the packed artifact when changing public entries.

[Module development](/development/module-development) covers creation and host installation; [DI](./dependency-injection) explains instance ownership and [testing](/development/testing) covers consumer checks.
