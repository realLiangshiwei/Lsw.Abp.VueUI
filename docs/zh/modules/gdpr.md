# GDPR Pro

## 用途与界面 {#screens}

用户登录后，可以从用户菜单申请导出或删除个人数据，查看导出进度并下载文件。GDPR 模块还提供 Cookie 同意提示条。

<DocsImage src="/images/modules/gdpr-request.png" alt="准备中的个人数据导出请求" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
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

通过 `createGdprRoutes(options)` 定制 `GdprRequestDto` 的工具栏和列。列配置沿用 `createFormPropContributors` 这个名称。扩展中可以通过 `GDPR_PAGE` 调用个人数据操作，也可以按上方的组件键替换页面或提示条。
