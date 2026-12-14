# SaaS

## 用途与界面 {#screens}

SaaS 模块用于管理租户和版本。管理员可以为租户分配版本、设置激活期限，也可以按版本或租户配置功能。

| 界面 | 字段 / 操作 |
| --- | --- |
| 新增租户 | 名称、版本、管理员邮箱/密码；默认激活，限时激活要求结束日期 |
| 编辑租户 | 名称、版本、激活；密码使用独立操作 |
| 版本 | 新增/编辑/删除、方案、功能及迁移租户到其他版本 |
| 设置 | 宿主设置中的 SaaS 分类 |

<DocsImage src="/images/modules/saas-tenants.png" alt="SaaS 租户管理" :width="1440" :height="1000" />

### 版本功能

在版本列表中点击 **Features**，即可编辑该版本的功能值。租户列表还提供连接字符串、邀请、设置密码和模拟登录等操作。

<DocsImage src="/images/modules/saas-edition-features.png" alt="选中版本的功能值" :width="1440" :height="1000" />

## 接入 {#integration}

接入 SaaS 时，用它替换开源租户管理模块的注册。CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

```bash
pnpm add @lsw-abpvue/saas \
  @lsw-abpvue/audit-logging \
  @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```ts
import '@lsw-abpvue/saas/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { provideSaasConfig } from '@lsw-abpvue/saas/config';

const providers = [provideSettingManagementConfig(), provideSaasConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
  lazyRoutes('/saas', () =>
    import('@lsw-abpvue/saas').then(module => module.createSaasRoutes()),
  ),
];
```

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/saas/tenants` | `Saas.TenantsComponent` | 租户 |
| `/saas/editions` | `Saas.EditionsComponent` | 版本 |
| 连接字符串对话框 | `Saas.ConnectionStringsComponent` | 租户连接值 |
| 租户密码对话框 | `Saas.SetTenantPasswordComponent` | 设置密码 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `Saas.Tenants` / `Saas.Editions` | 打开列表，增删改使用 Create、Update、Delete 后缀 |
| `Saas.Tenants.ManageFeatures` / `Saas.Editions.ManageFeatures` | 租户 / 版本功能对话框 |
| `Saas.Tenants.ManageConnectionStrings` | 连接字符串编辑器及受支持迁移操作 |
| `Saas.Tenants.Create` | 租户邀请操作 |
| `Saas.Tenants.SetPassword` | 密码操作 |
| `Saas.Tenants.Impersonation` | 以租户登录 |
| `Saas.SettingManagement` | 宿主 SaaS 设置 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 设置 | `Volo.Saas.EnableTenantBasedConnectionStringManagement` | 显示租户连接字符串管理 |
| UI 选项 | `oAuthConfig.impersonation.tenantImpersonation` | 设为 true 可使用租户模拟，目标需有效激活，调用者位于宿主上下文 |
| API 地址 | `apis.SaasHost.url` | SaaS 宿主 API |

| 功能对话框作用域 | `providerName` | `providerKey` |
| --- | --- | --- |
| 租户 | `T` | 租户 ID |
| 版本 | `E` | 版本 ID |

连接对话框从服务端读取可选数据库名称。要使用 **Apply Database Migrations**，租户必须已有默认连接字符串，操作人也需要管理权限。实体历史操作使用[审计日志](./audit-logging#integration)。

## 常见定制 {#customizations}

`SaasConfigOptions` 支持租户和版本的五类扩展，也支持 `tenantFormValidators` 和 `tenantFormAsyncValidators`。通过 `SAAS_TENANTS_PAGE` 和 `SAAS_EDITIONS_PAGE` 可以调用相应页面的操作。

### 修改租户操作文案

在默认应用资源定义 `InviteTenantAdministrator`，将 `tenantActionOptions` 传给 `createSaasRoutes(...)`；例子共用已有邀请对话框。

<<< ../../examples/pro-saas-tenant-actions.ts

### 增加租户校验

在默认应用资源添加 `ReservedTenantPrefix`。校验器接收 `AbpFormGroup`，返回本地化字段错误或 null。以 `key => localization.t(key)` 调用工厂，并将返回选项合入同一份路由注册。

<<< ../../examples/pro-tenant-validation.ts

仪表盘可组合 `AbpLatestTenantsWidget`、`AbpEditionsUsageWidget`；`/config` 的 `SaasEvents.TenantsChanged`、`.EditionsChanged` 在确认变更后通知视图。跨视图刷新使用[应用事件](/zh/core/event-bus)。
