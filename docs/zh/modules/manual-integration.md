# 手工接入模块

本指南以[身份管理](./identity)为例，介绍如何在已有的 Vue 应用中接入 ABP 模块。CLI 生成的应用已注册所选模块。要追加模块，可以直接从[注册模块](#registration)开始。

## 宿主依赖

准备一个能正常运行的 Vue 3.5、Vite 和 TypeScript 项目，确保已配置 Vite 的 Vue 插件、HTML 中的 `#app` 挂载点和 `src/` 下的入口文件。工具版本见[环境要求](/zh/guide/prerequisites)。安装以下基础依赖，再安装模块文档列出的包。

```bash
pnpm add vue@3.5.47 vue-router@^4.5.0 bootstrap@^5.3.0 bootstrap-icons@^1.13.0 \
  @lsw-abpvue/utils @lsw-abpvue/core @lsw-abpvue/oauth \
  @lsw-abpvue/account-core @lsw-abpvue/components \
  @lsw-abpvue/theme-shared @lsw-abpvue/theme-basic
```

## 运行时环境

创建 `public/dynamic-env.json`，填写 API 地址、认证服务地址（`issuer`）、SPA 客户端 ID 和授权范围。下面以本地 BookStore 为例。登录、退出和静默续期的回调地址都要在后端为该客户端注册。

```json
{
  "apis": { "default": { "url": "https://localhost:44300" } },
  "application": { "name": "BookStore", "baseUrl": "http://localhost:4200" },
  "production": false,
  "oAuthConfig": {
    "issuer": "https://localhost:44300",
    "clientId": "BookStore_App",
    "responseType": "code",
    "scope": "openid profile offline_access BookStore",
    "redirectUri": "http://localhost:4200",
    "postLogoutRedirectUri": "http://localhost:4200",
    "silentRefreshRedirectUri": "http://localhost:4200/silent-renew.html"
  }
}
```

如果模块单独部署，请按模块文档在 `apis` 下配置相应的 API 地址。详见[运行时配置](/zh/guide/configuration)。

## 注册模块 {#registration}

在已有 ABP Vue 应用中，先安装目标模块文档列出的依赖，再将示例中的 `providers` 和 `routes` 分别添加到现有数组。设置管理只需注册一次。

以下每组只注册一套界面。使用 Pro 模块时，可以保留作为依赖安装的开源包。

- 账户或账户 Pro
- 身份管理或身份管理 Pro
- 租户管理或 SaaS

### 从普通 Vue 项目接入身份管理

按[身份管理的接入说明](./identity#integration)安装依赖。将以下三个文件保存在 `src/` 下，让 `index.html` 加载 `pro-module-host.ts`，也可以在空的 `main.ts` 中导入它。

`src/pro-module-app.vue`

<<< ../../examples/pro-module-app.vue

`src/pro-module-registration.ts`

<<< ../../examples/pro-module-registration.ts

`src/pro-module-host.ts`

<<< ../../examples/pro-module-host.ts

## 续期页面

上面的配置使用独立页面静默续期。将入口文件保存为 `src/pro-silent-renew.ts`，将 `silent-renew.html` 放在 `index.html` 所在的目录。

<<< ../../examples/pro-silent-renew.ts

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Renewing the session</title>
  </head>
  <body>
    <script type="module" src="/src/pro-silent-renew.ts"></script>
  </body>
</html>
```

将 `index.html` 和 `silent-renew.html` 都设为 Vite 构建入口。以下配置启用 Vue 插件，开发服务器使用端口 4200。

<<< ../../examples/pro-module-vite.config.ts

## 样式与外壳组件

| 接入项 | 做法 |
| --- | --- |
| 模块样式 | 导入各模块接入指南中列出的 `style.css` |
    | 文件资源权限 | 同时导入文件管理和权限管理的样式 |
    | 模块设置 | 先注册设置管理及其路由，再注册提供设置项的模块 |
    | 实体历史 | 在应用布局中挂载审计日志的 [`EntityHistoryHost`](./audit-logging#integration) |
    | Cookie 同意 | 在应用布局中挂载 [`AbpGdprCookieConsent`](./gdpr#integration) |
    | 账户空闲提示 | 由账户 Pro 的管理端配置自动挂载 |

## 模块本地化 {#module-localization}

大多数界面文案来自各模块的后端本地化资源。以下三个模块还需要在后端应用的默认资源中补充文案。CLI 只合并已选模块的文案，并保留已有翻译。

| 选中模块 | 额外应用资源键 |
| --- | --- |
| 聊天 | `ChatUi:*` |
| 文件管理 | `FileManagementUi:*` |
| CMS Kit Pro | `CmsKitProUi:*` |

如果选中了其中的模块，并使用了 `new --no-backend` 或 `switch-ui --skip-backend-config`，请手工完成合并。

1. 打开前端项目中的 `.abpvue/backend-localization/`。这些文件供后端使用，请保留在浏览器的公共目录之外。
2. 按语言将各文件中的 `texts` 合并到对应后端资源，保留已有翻译。随附资源覆盖 `en`、`zh-Hans`、`zh-Hant` 和 `ar`。
3. 重启后端，刷新前端，检查所选语言下的界面文案。

## 定制与验证

把自定义标签加入后端应用的默认本地化资源。示例中的 `::Key` 会从该资源读取对应的翻译。将定制选项传给模块的路由工厂。

运行项目的类型检查和构建命令。按模块文档列出的路由打开页面，使用具有相应权限的账户验证操作。
