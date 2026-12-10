# 身份管理 Pro

## 用途与界面 {#screens}

身份管理 Pro 提供商业用户、角色、声明类型、组织单元、安全日志及用户会话，在 OSS 用户/角色界面上加入导入导出、邀请及账户管理操作。

| 界面 | 界面行为 |
| --- | --- |
| 用户 | 高级筛选、查找/导入/导出、角色/组织分配、账户操作 |
| 组织单元 | 树、选中节点成员/角色、移动节点或全部成员 |
| 角色与声明 | 角色、权限及声明定义；静态角色保留名称且不可删除 |

<DocsImage src="/images/organization-units.png" alt="VueDemo 组织单元，示例数据" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

```bash
pnpm add @lsw-abpvue/identity-pro \
  @lsw-abpvue/account \
  @lsw-abpvue/account-pro \
  @lsw-abpvue/audit-logging \
  @lsw-abpvue/identity \
  @lsw-abpvue/permission-management \
  @lsw-abpvue/setting-management \
  qrcode@1.5.4
```

示例包含身份设置分类所需的 Setting Management；实体历史操作另需[审计日志 host](./audit-logging#integration)。

```ts
import '@lsw-abpvue/identity-pro/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { provideIdentityProConfig } from '@lsw-abpvue/identity-pro/config';

const providers = [provideSettingManagementConfig(), provideIdentityProConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
  lazyRoutes('/identity', () =>
    import('@lsw-abpvue/identity-pro').then(module => module.createIdentityProRoutes()),
  ),
];
```

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/identity/users` | `Identity.UsersComponent` | 用户 |
| `/identity/roles` | `Identity.RolesComponent` | 角色 |
| `/identity/claim-types` | `Identity.ClaimsComponent` | 声明定义 |
| `/identity/organization-units` | `Identity.OrganizationUnitsComponent` | 组织树 |
| 选中组织的成员 | `Identity.OrganizationMembersComponent` | 成员表 |
| 选中组织的角色 | `Identity.OrganizationRolesComponent` | 角色表 |
| `/identity/security-logs` | `Identity.SecurityLogs` | 安全日志 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpIdentity.Users` / `AbpIdentity.Roles` | 用户 / 角色列表，增删改使用 Create、Update、Delete 后缀 |
| `AbpIdentity.Users.ManagePermissions` / `AbpIdentity.Roles.ManagePermissions` | 用户 / 角色授权 |
| `AbpIdentity.Users.Update.ManageRoles` / `AbpIdentity.Users.Update.ManageOU` | 用户编辑器中的角色 / 组织字段 |
| `AbpIdentity.Users.ViewDetails` / `AbpIdentity.Users.Import` / `AbpIdentity.Users.Export` / `AbpIdentity.Users.Impersonation` | 用户详情 / 导入 / 导出 / 模拟登录 |
| `AbpIdentity.ClaimTypes` | 声明定义，编辑使用 Create、Update、Delete 后缀 |
| `AbpIdentity.OrganizationUnits` | 组织页 |
| `AbpIdentity.OrganizationUnits.ManageOU` | 新增/重命名/删除/移动节点及批量成员操作 |
| `AbpIdentity.OrganizationUnits.ManageMembers` / `AbpIdentity.OrganizationUnits.ManageRoles` | 单个成员 / 角色分配 |
| `AbpIdentity.SecurityLogs` / `AbpIdentity.Sessions` | 日志 / 用户会话 |
| `AbpIdentity.SettingManagement` | 身份设置分类 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `Identity.TwoFactor` | 用户 2FA 管理要求 `Optional` |
| 设置 | `Abp.Identity.TwoFactor.Behaviour` | 该操作要求 `Optional` |
| 租户上下文 | `multiTenancy.userSharingStrategy` | 值为 1 时限制租户中的宿主级账户操作，并开放共享用户邀请 |
| API 地址 | `apis.AbpIdentity.url` | 商业身份 API 宿主 |

### 操作条件

锁定排除当前用户并要求允许锁定；解锁要求账户当前已锁定；删除排除当前用户。组织“移动”改变树父级，“移动全部用户”打开成员重分配对话框。用户导出使用已应用列表筛选，导入展示服务端处理结果及失败行。

## 常见定制 {#customizations}

| 目标 | 贡献者 |
| --- | --- |
| Users / Roles / Claims | 列、行操作、工具栏、新增/编辑字段 |
| Organization Units | 树工具栏及新增/编辑字段 |
| Organization Members / Roles | 列及行操作 |
| Security Logs | 列、行操作及工具栏 |

完整列示例使用 Pro 代理的 `IdentityUserDto`。在默认应用资源添加 `FullName`，通过 `createIdentityProRoutes(proUserColumns)` 传入。

<<< ../../examples/pro-user-columns.ts

贡献操作通过 `data.getInjected(...)` 解析 `IDENTITY_PRO_USERS_PAGE`、`IDENTITY_PRO_ROLES_PAGE`、`ORGANIZATION_UNITS_PAGE` 或 `IDENTITY_PRO_SECURITY_LOGS_PAGE`。组织命令包含 `move(unit)`、`moveAllUsers(unit)`；安全日志命令包含 `filter(field, value)`、`viewDetails(record)`。

把选项传给模块路由工厂。[列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)说明贡献者写法；整页调整使用[组件替换](/zh/customization/replacement)。
