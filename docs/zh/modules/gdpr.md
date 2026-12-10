# GDPR Pro

## 用途与界面 {#screens}

GDPR 提供个人数据请求页与 Cookie 同意条。页面展示请求准备/下载状态，并支持后端删除请求，从已登录用户菜单进入。

<DocsImage src="/images/modules/gdpr-request.png" alt="准备中的个人数据导出请求" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

```bash
pnpm add @lsw-abpvue/gdpr
```

```ts
import '@lsw-abpvue/gdpr/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideGdprConfig } from '@lsw-abpvue/gdpr/config';

const providers = [provideGdprConfig()];
const routes = [
  lazyRoutes('/gdpr', () =>
    import('@lsw-abpvue/gdpr').then(module => module.createGdprRoutes()),
  ),
];
```

在应用外壳挂载 `/config` 的 `AbpGdprCookieConsent`。

<<< ../../examples/pro-gdpr-shell.vue

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/gdpr` | `Gdpr.GdprComponent` | 个人数据请求 |
| 外壳提示条 | `Gdpr.CookieConsentComponent` | Cookie 同意 |

## 权限与配置 {#permissions-configuration}

个人数据页要求活动租户上下文中的当前用户已登录，请求可用性与下载有效期由 GDPR 服务返回。

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| API 地址 | `apis.Gdpr.url` | GDPR API 宿主 |
| UI 选项 | `isEnabled` | Cookie 提示条默认启用 |
| UI 选项 | `cookiePolicyUrl` / `privacyPolicyUrl` | 提示条显示的政策链接 |
| UI 选项 | `expireDate` | 同意过期时间，默认配置后六个月 |

Cookie 选项通过 `provideGdprConfig(withCookieConsentOptions(...))` 应用。已有 `.AspNet.Consent=true` Cookie 时隐藏提示条。

```ts
import { provideGdprConfig, withCookieConsentOptions } from '@lsw-abpvue/gdpr/config';

const gdprConfig = provideGdprConfig(
  withCookieConsentOptions({
    cookiePolicyUrl: '/cookie-policy',
    privacyPolicyUrl: '/privacy-policy',
  }),
);
```

## 常见定制 {#customizations}

`createGdprRoutes(options)` 接受 `GdprRequestDto` 的工具栏及列贡献，列映射沿用 API 名称 `createFormPropContributors`。`GDPR_PAGE` 向贡献者提供个人数据命令，替换页面或提示条使用上方组件 key。
