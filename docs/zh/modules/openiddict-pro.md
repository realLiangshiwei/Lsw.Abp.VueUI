# OpenIddict Pro

## 用途与界面 {#screens}

OpenIddict Pro 提供 Applications 与 Scopes 管理。应用表单维护客户端类型、授权流程、权限、登录/退出回调 URI；Scope 表单维护客户端可用的命名资源。

| 界面 / 对话框 | 操作 |
| --- | --- |
| 应用 | 新增/编辑/删除、权限、访问令牌操作、历史 |
| Scope | 新增/编辑/删除与历史 |

<DocsImage src="/images/modules/openiddict-applications.png" alt="已注册的 OpenIddict 应用" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

```bash
pnpm add @lsw-abpvue/openiddict-pro \
  @lsw-abpvue/audit-logging \
  @lsw-abpvue/permission-management \
  @lsw-abpvue/setting-management
```

历史操作使用可选[审计日志 host](./audit-logging#integration)。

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

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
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

URI 与流程控件随所选客户端类型变化。这里维护服务端客户端记录，Vue SPA 使用环境配置指定的客户端。

## 常见定制 {#customizations}

`OpenIddictProConfigOptions` 为 Applications（`ApplicationDto`）、Scopes（`ScopeDto`）支持五类贡献映射，通过 `createOpenIddictProRoutes(options)` 传入。

| 公开辅助项 | 用途 |
| --- | --- |
| `defaultApplicationsTypeList` | 客户端类型选项 |
| `defaultUriPattern` / `UrisValidator` | 兼容的 URI 字段 |
| `allowFlow` / `hashSetParser` | 流程依赖字段与集合输入 |

把选项传给模块路由工厂。[列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)说明贡献者写法；整页调整使用[组件替换](/zh/customization/replacement)。
