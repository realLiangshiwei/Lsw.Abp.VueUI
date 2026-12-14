# 应用模块

按 ABP 后端已安装的模块选择 Vue UI。Pro 表示需要对应的 ABP 商业模块。

## 开源模块

| 模块 | npm 包 | 功能 |
| --- | --- | --- |
| [账户](./account) | `@lsw-abpvue/account` | 登录、注册与个人资料 |
| [身份管理](./identity) | `@lsw-abpvue/identity` | 用户与角色 |
| [租户管理](./tenant-management) | `@lsw-abpvue/tenant-management` | 租户、功能与连接字符串 |
| [权限管理](./permission-management) | `@lsw-abpvue/permission-management` | 用户、角色与客户端授权 |
| [功能管理](./feature-management) | `@lsw-abpvue/feature-management` | 租户、版本与宿主的功能配置 |
| [设置管理](./setting-management) | `@lsw-abpvue/setting-management` | 邮件、账户与时区等设置 |

## Pro 模块

| 模块 | npm 包 | 功能 |
| --- | --- | --- |
| [账户 Pro](./account-pro) | `@lsw-abpvue/account-pro` | 账户安全与管理设置 |
| [身份管理 Pro](./identity-pro) | `@lsw-abpvue/identity-pro` | 用户、角色、组织单元与会话 |
| [SaaS](./saas) | `@lsw-abpvue/saas` | 租户与版本 |
| [审计日志](./audit-logging) | `@lsw-abpvue/audit-logging` | 请求日志与实体变更历史 |
| [语言管理](./language-management) | `@lsw-abpvue/language-management` | 语言与界面翻译 |
| [文本模板管理](./text-template-management) | `@lsw-abpvue/text-template-management` | 编辑与还原文本模板 |
| [OpenIddict Pro](./openiddict-pro) | `@lsw-abpvue/openiddict-pro` | 应用与作用域 |
| [GDPR](./gdpr) | `@lsw-abpvue/gdpr` | 个人数据请求与 Cookie 同意 |
| [聊天](./chat) | `@lsw-abpvue/chat` | 即时消息与会话记录 |
| [文件管理](./file-management) | `@lsw-abpvue/file-management` | 目录、文件共享与访问权限 |
| [CMS Kit Pro](./cms-kit-pro) | `@lsw-abpvue/cms-kit-pro` | 常见问题、投票、订阅与反馈 |

<span id="module-localization"></span>

使用 [CLI 选择模块](/zh/cli/#module-selection)，或在已有项目中[手工接入模块](./manual-integration)并[配置本地化](./manual-integration#module-localization)。
