# 身份管理

## 用途与界面 {#screens}

管理员可以在身份管理中维护用户和角色，为用户分配角色，也可以直接在用户或角色列表中设置权限。

<DocsImage src="/images/modules/identity-users.png" alt="Identity 用户管理页面" :width="1440" :height="1000" />

| 界面 | 常用操作 |
| --- | --- |
| 用户 | 查询、新建、编辑、删除、分配角色、权限 |
| 角色 | 新建/编辑角色、默认/公开标志、权限 |

<DocsImage src="/images/modules/identity-roles.png" alt="Identity 角色管理页面" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

```bash
pnpm add @lsw-abpvue/identity \
  @lsw-abpvue/permission-management
```

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideIdentityConfig } from '@lsw-abpvue/identity/config';

const providers = [provideIdentityConfig()];
const routes = [
  lazyRoutes('/identity', () =>
    import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes()),
  ),
];
```

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/identity/users` | `Identity.UsersComponent` | 用户列表 |
| `/identity/roles` | `Identity.RolesComponent` | 角色列表 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpIdentity.Users` | 打开用户页 |
| `AbpIdentity.Users.Create` / `AbpIdentity.Users.Update` / `AbpIdentity.Users.Delete` | 新建、编辑或删除用户 |
| `AbpIdentity.Users.ManagePermissions` | 用户权限对话框 |
| `AbpIdentity.Roles` | 打开角色页 |
| `AbpIdentity.Roles.Create` / `AbpIdentity.Roles.Update` / `AbpIdentity.Roles.Delete` | 新建、编辑或删除角色 |
| `AbpIdentity.Roles.ManagePermissions` | 角色权限对话框 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| API 地址 | `apis.AbpIdentity.url` | 身份 API 宿主 |

为用户授权时，权限对话框使用提供者 `U` 和用户 ID。为角色授权时，使用 `R` 和角色名。使用商业身份模块时，改用[身份管理 Pro](./identity-pro) 的注册方式。

## 常见定制 {#customizations}

通过 `IdentityConfigOptions` 可以定制用户和角色列表的列、行操作、工具栏及新建和编辑表单。下面的示例为用户列表添加显示名称列和一个显示用户名的行操作。将配置传给 `createIdentityRoutes(identityOptions)`。

<<< ../../examples/users-extension.ts

定制示例见[表格列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)。要替换整个页面，请使用[组件替换](/zh/customization/replacement)。
