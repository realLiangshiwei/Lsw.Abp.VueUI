# 应用模块

按 ABP 后端已安装模块选择 UI。所有 Vue 包采用 MIT 许可证，Pro 表示适配相应商业后端。

## 模块目录

| 模块 | npm 包 | 后端 / 用途 |
| --- | --- | --- |
| [账户](./account) | `@lsw-abpvue/account` | OSS |
| [账户 Pro](./account-pro) | `@lsw-abpvue/account-pro` | 商业后端 |
| [身份管理](./identity) | `@lsw-abpvue/identity` | OSS |
| [身份管理 Pro](./identity-pro) | `@lsw-abpvue/identity-pro` | 商业后端 |
| [租户管理](./tenant-management) | `@lsw-abpvue/tenant-management` | OSS |
| [SaaS](./saas) | `@lsw-abpvue/saas` | 商业后端 |
| [权限管理](./permission-management) | `@lsw-abpvue/permission-management` | 共用 |
| [功能管理](./feature-management) | `@lsw-abpvue/feature-management` | 共用 |
| [设置管理](./setting-management) | `@lsw-abpvue/setting-management` | 共用 |
| [审计日志](./audit-logging) | `@lsw-abpvue/audit-logging` | 商业后端 |
| [语言管理](./language-management) | `@lsw-abpvue/language-management` | 商业后端 |
| [文本模板管理](./text-template-management) | `@lsw-abpvue/text-template-management` | 商业后端 |
| [OpenIddict Pro](./openiddict-pro) | `@lsw-abpvue/openiddict-pro` | 商业后端 |
| [GDPR](./gdpr) | `@lsw-abpvue/gdpr` | 商业后端 |
| [聊天](./chat) | `@lsw-abpvue/chat` | 商业后端 |
| [文件管理](./file-management) | `@lsw-abpvue/file-management` | 商业后端 |
| [CMS Kit Pro](./cms-kit-pro) | `@lsw-abpvue/cms-kit-pro` | 商业后端 |

## 选择与接入

Account / Account Pro、Identity / Identity Pro、Tenant Management / SaaS 每组选一套 UI。CLI 读取后端引用，接入选中的路由、提供者及样式。Account Pro 管理、Identity Pro、SaaS、Audit Logging、Chat、CMS Kit Pro 向 Setting Management 提供分类。选择规则见 [CLI 手册](/zh/cli/#module-selection)，已有 Vue 宿主见[手工接入](./manual-integration)。

每个模块按相同顺序介绍：界面、接入、路由/key、权限/配置、常见定制。

## 模块本地化 {#module-localization}

| 选中模块 | 额外应用文案 |
| --- | --- |
| Chat | `ChatUi:*` |
| File Management | `FileManagementUi:*` |
| CMS Kit Pro | `CmsKitProUi:*` |

CLI 只把这些选中模块的文案合入后端默认应用资源，保留已有值；其他模块标签使用各自后端资源。

`new --no-backend`、`switch-ui --skip-backend-config` 会把所选输入及说明放在 `.abpvue/backend-localization/`。按文化把 `texts` 合入后端资源，保留已有翻译并重启后端。这些后端输入放在浏览器公共目录之外，提供文化为 `en`、`zh-Hans`、`zh-Hant`、`ar`。
