# 租户管理

## 用途与界面 {#screens}

宿主管理员可以新建或重命名租户，并为每个租户配置功能和数据库连接字符串。

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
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

功能对话框使用 `providerName="T"` 和所选租户的 ID。登录时的租户选择器由应用外壳提供。需要管理版本、激活日期等信息时，请使用 [SaaS](./saas)。

<DocsImage src="/images/modules/tenant-features.png" alt="选中租户的功能管理对话框" :width="1440" :height="1000" />

## 常见定制 {#customizations}

将 `TenantManagementConfigOptions` 传给 `createTenantManagementRoutes(options)`，即可定制租户列表和表单。五类扩展都使用组件键 `TenantManagement.TenantsComponent` 和记录类型 `TenantDto`。后端对象扩展使用 `TenantManagement.Tenant` 实体元数据。

定制示例见[表格列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)。要替换整个页面，请使用[组件替换](/zh/customization/replacement)。
