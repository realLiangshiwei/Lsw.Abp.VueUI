# 租户管理

## 用途与界面 {#screens}

租户管理为宿主管理员提供 OSS 租户列表，可新建、重命名租户，管理功能值及打开连接字符串对话框。登录时的租户选择器位于应用外壳。

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

```bash
pnpm add @lsw-abpvue/tenant-management \
  @lsw-abpvue/feature-management \
  @lsw-abpvue/setting-management
```

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideTenantManagementConfig } from '@lsw-abpvue/tenant-management/config';

const providers = [provideTenantManagementConfig()];
const routes = [
  lazyRoutes('/tenant-management', () =>
    import('@lsw-abpvue/tenant-management').then(module => module.createTenantManagementRoutes()),
  ),
];
```

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/tenant-management/tenants` | `TenantManagement.TenantsComponent` | 租户列表与编辑器 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpTenantManagement.Tenants` | 打开列表 |
| `AbpTenantManagement.Tenants.Create` / `AbpTenantManagement.Tenants.Update` / `AbpTenantManagement.Tenants.Delete` | 租户新增/编辑/删除 |
| `AbpTenantManagement.Tenants.ManageFeatures` | 功能对话框 |
| `AbpTenantManagement.Tenants.ManageConnectionStrings` | 连接字符串对话框 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| API 地址 | `apis.AbpTenantManagement.url` | 租户管理 API 宿主 |

功能对话框接收 `providerName="T"` 和选中租户 ID。版本、激活日期和扩展操作使用 [SaaS](./saas)。

<DocsImage src="/images/modules/tenant-features.png" alt="选中租户的功能管理对话框" :width="1440" :height="1000" />

## 常见定制 {#customizations}

将 `TenantManagementConfigOptions` 传给 `createTenantManagementRoutes(options)`，五类贡献映射以 `TenantManagement.TenantsComponent` 和 `TenantDto` 为目标。后端对象扩展使用 `TenantManagement.Tenant` 实体元数据。

把选项传给模块路由工厂。[列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)说明贡献者写法；整页调整使用[组件替换](/zh/customization/replacement)。
