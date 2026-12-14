# OpenIddict Pro

## 用途与界面 {#screens}

OpenIddict Pro 用于管理客户端应用和作用域。你可以为应用设置客户端类型、授权流程、权限以及登录和退出回调地址，并为作用域指定可访问的资源。

| 界面 / 对话框 | 操作 |
| --- | --- |
| 应用 | 新增/编辑/删除、权限、访问令牌操作、历史 |
| Scope | 新增/编辑/删除与历史 |

<DocsImage src="/images/modules/openiddict-applications.png" alt="已注册的 OpenIddict 应用" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

```bash
pnpm add @lsw-abpvue/openiddict-pro \
  @lsw-abpvue/audit-logging \
  @lsw-abpvue/permission-management \
  @lsw-abpvue/setting-management
```

要查看实体历史，请[接入审计日志](./audit-logging#integration)并挂载 `EntityHistoryHost`。

```ts
import '@lsw-abpvue/openiddict-pro/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideOpenIddictProConfig } from '@lsw-abpvue/openiddict-pro/config';

const providers = [provideOpenIddictProConfig()];
const routes = [
  lazyRoutes('/openiddict', () =>
    import('@lsw-abpvue/openiddict-pro').then(module => module.createOpenIddictProRoutes()),
  ),
];
```

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/openiddict/Applications` | `OpenIddictPro.Applications` | 应用，路径中 A 大写 |
| `/openiddict/Scopes` | `OpenIddictPro.Scopes` | Scope，路径中 S 大写 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `OpenIddictPro.Application` | 应用列表 |
| `OpenIddictPro.Application.Create` / `OpenIddictPro.Application.Update` / `OpenIddictPro.Application.Delete` | 应用增删改 |
| `OpenIddictPro.Application.ManagePermissions` | 客户端权限对话框 |
| `OpenIddictPro.Application.GenerateAccessToken` | 访问令牌操作 |
| `OpenIddictPro.Scope` | Scope 列表 |
| `OpenIddictPro.Scope.Create` / `OpenIddictPro.Scope.Update` / `OpenIddictPro.Scope.Delete` | Scope 增删改 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| API 地址 | `apis.OpenIddictPro.url` | OpenIddict 管理 API |

可配置的回调地址和授权流程取决于客户端类型。此处管理的是服务端的客户端记录。Vue 应用使用哪个客户端由环境配置决定。

## 常见定制 {#customizations}

将 `OpenIddictProConfigOptions` 传给 `createOpenIddictProRoutes(options)`，即可定制应用和作用域页面。两个页面都支持五类扩展，记录类型分别为 `ApplicationDto` 和 `ScopeDto`。

| 公开辅助项 | 用途 |
| --- | --- |
| `defaultApplicationsTypeList` | 客户端类型选项 |
| `defaultUriPattern` / `UrisValidator` | 兼容的 URI 字段 |
| `allowFlow` / `hashSetParser` | 流程依赖字段与集合输入 |

定制示例见[表格列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)。要替换整个页面，请使用[组件替换](/zh/customization/replacement)。
