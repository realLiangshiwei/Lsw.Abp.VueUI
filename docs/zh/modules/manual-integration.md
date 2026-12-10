# 手工接入模块

本页用于向已有 Vue/Vite 宿主加入模块，生成应用已包含共用宿主及所选模块注册。

## 宿主依赖

从可运行的 Vue 3.5/Vite/TypeScript 应用开始，具备 Vue Vite 插件、HTML `#app` 元素及 `src/` 下浏览器入口。工具版本见[环境要求](/zh/guide/prerequisites)。先安装共用运行时包，再安装模块章节列出的专用包。

```bash
pnpm add vue@3.5.41 vue-router@^4.5.0 bootstrap@^5.3.0 bootstrap-icons@^1.13.0 \
  @lsw-abpvue/utils @lsw-abpvue/core @lsw-abpvue/oauth \
  @lsw-abpvue/account-core @lsw-abpvue/components \
  @lsw-abpvue/theme-shared @lsw-abpvue/theme-basic
```

## 运行时环境

创建 `public/dynamic-env.json`，填写后端使用的 API/issuer 地址、已初始化 SPA 客户端 ID 与 Scope。示例使用本地 BookStore 地址，登录、退出及续期回调 URI 都注册到该后端客户端。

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

独立托管的模块使用对应章节列出的精确 `apis` key；环境加载及部署地址见[配置](/zh/guide/configuration)。

## 宿主与模块注册

下面三个完整文件组合 Identity 宿主。把它们一起保存到 `src/`，安装 [Identity](./identity)，再把 `pro-module-host.ts` 作为 HTML 模块入口，或从空 main.ts 导入。

<<< ../../examples/pro-module-app.vue

<<< ../../examples/pro-module-registration.ts

<<< ../../examples/pro-module-host.ts

已有 ABP Vue 应用把新模块提供者/路由合入当前数组。模块章节中的 `providers`、`routes` 替换示例 Identity 注册，共用的 Setting Management 保留一份。Account Pro、Identity Pro、SaaS 使用各自路由工厂，其 OSS peer 包可以继续作为依赖安装。

## 续期页面

上面环境指向独立续期页，将入口保存为 `src/pro-silent-renew.ts`，HTML 保存为与 index.html 同级的 `silent-renew.html`。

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

把两个 HTML 输入合入现有 Vite 配置。下面完整最小配置保留 Vue 支持，并使用 4200 端口。

<<< ../../examples/pro-module-vite.config.ts

## 样式与外壳组件

| 接入项 | 做法 |
| --- | --- |
| 模块 CSS | 导入模块章节列出的 style.css |
| 文件资源权限 | 导入 File Management 与 Permission Management CSS |
| 设置贡献 | 注册 Setting Management/config 及其路由，再注册贡献模块 |
| 实体历史 | 在已有外壳挂载 Audit Logging 历史 host |
| GDPR 同意 | 在已有外壳挂载 AbpGdprCookieConsent |
| 账户空闲提示 | 由 Account Pro 管理员配置挂载 |

## 模块文案与定制

Chat、File Management、CMS Kit Pro 按[模块本地化](./index#module-localization)交付所选文案。自定义标签加入后端应用资源，示例中的 `::Key` 使用其默认资源解析；将导出的选项对象传给模块路由工厂。

运行宿主 typecheck/build，打开模块 URL，并检查应用需要的操作；各章给出精确路由、key 及访问条件。
