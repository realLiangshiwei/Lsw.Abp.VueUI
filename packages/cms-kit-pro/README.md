# @lsw-abpvue/cms-kit-pro

CMS Kit Pro administration for ABP 10.7: newsletters, polls, FAQ, page feedback, contact
settings and URL forwarding. Base CMS Kit and public widgets are separate.

Register `provideCmsKitProAdminConfig()` from `/config`, lazily load
`createCmsKitProAdminRoutes()` from the main entry, and import
`@lsw-abpvue/cms-kit-pro/style.css`. Setting Management must also be registered.

The module preserves official component keys, policies, localization and generated DTOs.
Its five contributor maps customize lists and forms. HTTP proxies are available from
`/proxy`; feature state is shared by `/common` and `/config`.

The FAQ editor uses `@toast-ui/editor` 3.2.2 under the MIT license, with usage statistics
disabled. No ABP Angular implementation, LeptonX assets or official logos are included.

See the [integration guide](../../docs/modules/cms-kit-pro.md).
