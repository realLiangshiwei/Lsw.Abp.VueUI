# 身份管理 Pro

## 用途与界面 {#screens}

身份管理 Pro 在用户和角色管理的基础上，增加了用户邀请、批量导入导出和账户管理操作。管理员还可以管理组织单元、声明类型和用户会话，查看安全日志。

| 界面 | 界面行为 |
| --- | --- |
| 用户 | 高级筛选、查找/导入/导出、角色/组织分配、账户操作 |
| 组织单元 | 树、选中节点成员/角色、移动节点或全部成员 |
| 角色与声明 | 角色、权限及声明定义；静态角色保留名称且不可删除 |

<DocsImage src="/images/organization-units.png" alt="VueDemo 组织单元，示例数据" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

示例已注册设置管理模块，用于显示身份设置。要查看实体历史，还需[接入审计日志](./audit-logging#integration)并挂载 `EntityHistoryHost`。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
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

- 当前用户不能锁定或删除自己的账户。只有允许锁定的账户才能锁定，只有已锁定的账户才能解锁。
- 在组织树中，选择 **Move** 更改上级组织，选择 **Move all users** 打开成员重新分配对话框。
- 导出沿用用户列表的筛选条件。导入完成后，页面显示服务端处理结果和失败的行。

## 常见定制 {#customizations}

| 目标 | 贡献者 |
| --- | --- |
| Users / Roles / Claims | 列、行操作、工具栏、新增/编辑字段 |
| Organization Units | 树工具栏及新增/编辑字段 |
| Organization Members / Roles | 列及行操作 |
| Security Logs | 列、行操作及工具栏 |

以下示例使用 Pro 代理的 `IdentityUserDto` 添加姓名列。在默认应用资源中添加 `FullName` 文案，再调用 `createIdentityProRoutes(proUserColumns)` 注册列配置。

<<< ../../examples/pro-user-columns.ts

在自定义操作中，用 `data.getInjected(...)` 获取 `IDENTITY_PRO_USERS_PAGE`、`IDENTITY_PRO_ROLES_PAGE`、`ORGANIZATION_UNITS_PAGE` 或 `IDENTITY_PRO_SECURITY_LOGS_PAGE`。组织单元页面提供 `move(unit)` 和 `moveAllUsers(unit)`，安全日志页面提供 `filter(field, value)` 和 `viewDetails(record)`。

定制示例见[表格列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)。要替换整个页面，请使用[组件替换](/zh/customization/replacement)。
