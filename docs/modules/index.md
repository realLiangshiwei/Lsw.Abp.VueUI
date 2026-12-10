# Application modules

Choose the UI for the modules installed in your ABP backend. All Vue packages use MIT; Pro identifies an adapter for the corresponding commercial backend.

## Module catalog

| Module | npm package | Backend / use |
| --- | --- | --- |
| [Account](./account) | `@lsw-abpvue/account` | OSS |
| [Account Pro](./account-pro) | `@lsw-abpvue/account-pro` | Commercial backend |
| [Identity](./identity) | `@lsw-abpvue/identity` | OSS |
| [Identity Pro](./identity-pro) | `@lsw-abpvue/identity-pro` | Commercial backend |
| [Tenant Management](./tenant-management) | `@lsw-abpvue/tenant-management` | OSS |
| [SaaS](./saas) | `@lsw-abpvue/saas` | Commercial backend |
| [Permission Management](./permission-management) | `@lsw-abpvue/permission-management` | Shared |
| [Feature Management](./feature-management) | `@lsw-abpvue/feature-management` | Shared |
| [Setting Management](./setting-management) | `@lsw-abpvue/setting-management` | Shared |
| [Audit Logging](./audit-logging) | `@lsw-abpvue/audit-logging` | Commercial backend |
| [Language Management](./language-management) | `@lsw-abpvue/language-management` | Commercial backend |
| [Text Template Management](./text-template-management) | `@lsw-abpvue/text-template-management` | Commercial backend |
| [OpenIddict Pro](./openiddict-pro) | `@lsw-abpvue/openiddict-pro` | Commercial backend |
| [GDPR](./gdpr) | `@lsw-abpvue/gdpr` | Commercial backend |
| [Chat](./chat) | `@lsw-abpvue/chat` | Commercial backend |
| [File Management](./file-management) | `@lsw-abpvue/file-management` | Commercial backend |
| [CMS Kit Pro](./cms-kit-pro) | `@lsw-abpvue/cms-kit-pro` | Commercial backend |

## Select and integrate

Use one UI from each pair: Account / Account Pro, Identity / Identity Pro, Tenant Management / SaaS. The CLI reads backend references and registers selected routes, providers and styles. Account Pro administration, Identity Pro, SaaS, Audit Logging, Chat and CMS Kit Pro contribute categories to Setting Management. See the [CLI handbook](/cli/#module-selection) for selections, and [manual integration](./manual-integration) for an existing Vue host.

Each module chapter follows the same order: screens, integration, routes/keys, permissions/configuration, then customizations.

## Module localization {#module-localization}

| Selected module | Additional application keys |
| --- | --- |
| Chat | `ChatUi:*` |
| File Management | `FileManagementUi:*` |
| CMS Kit Pro | `CmsKitProUi:*` |

The CLI merges only these selected modules' texts into the backend default application resource and preserves existing values. Other module labels use their backend resources.

`new --no-backend` and `switch-ui --skip-backend-config` place the selected inputs and instructions under `.abpvue/backend-localization/`. Merge the supplied `texts` into the matching backend culture resource, preserve existing translations and restart the backend. Keep these backend inputs outside the browser public directory. Cultures supplied are `en`, `zh-Hans`, `zh-Hant` and `ar`.
