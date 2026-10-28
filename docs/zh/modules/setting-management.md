# 设置管理

模块与宿主可以扩展页签树的设置页面。

## 安装与注册

```bash
pnpm add @lsw-abpvue/setting-management
```

```ts
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { lazyRoutes } from '@lsw-abpvue/core/router';

const moduleConfig = provideSettingManagementConfig();
const moduleRoute = lazyRoutes('/setting-management', () =>
  import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
);
```

将 `moduleConfig` 放入启动提供者，`moduleRoute` 放入路由数组。后端需要安装对应 ABP 模块。

## 路由与 key

| 页面 | 路由 | Key |
| --- | --- | --- |
| 设置 | `/setting-management` | `SettingManagement.SettingsComponent` |

## 权限与配置

邮件使用 `SettingManagement.Emailing`，发送测试使用 `SettingManagement.Emailing.Test`。时区使用 `SettingManagement.TimeZone` 并要求后端启用时区能力。页签按权限、功能与 API 可用性显示。

## 行为与定制

提供邮件、账户和时区页签。默认账户页签只读显示本地登录与自注册设置，开源账户模块没有更新它们的端点。宿主可用可写适配器替换 `/config` 的 `AccountSettingsService`，要求的策略应匹配自定义 API。先注册设置配置，再注册功能配置。自定义页签使用 `SettingTabsService`，见[资料与设置页签](/zh/customization/profile-settings)。

服务和 DTO 从 `@lsw-abpvue/setting-management/proxy` 导入。启动配置从包的 `/config` 入口导入，页面贡献者传给对应路由工厂。

各类别在内存中保留未保存的编辑。切回类别时重新读取当前设置，保留已编辑字段并更新未编辑字段。身份、租户或可见类别变化会清理缓存实例。自定义类别可使用 Vue 的 `onActivated`，或从 `/config` 导入 `useSettingTabRefresh`，在首次加载后再次进入时刷新。通过 `useSettingDraft` 注册修改状态，可接入页面的未保存修改保护。
