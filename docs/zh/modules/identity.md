# 身份管理

## 用途与界面 {#screens}

身份管理提供 OSS 用户和角色页面。用户编辑器加载角色选项及用户详情，再保存资料与角色关系。用户行和角色行可打开各自的权限对话框。

<DocsImage src="/images/modules/identity-users.png" alt="Identity 用户管理页面" :width="1440" :height="1000" />

| 界面 | 常用操作 |
| --- | --- |
| 用户 | 查询、新建、编辑、删除、分配角色、权限 |
| 角色 | 新建/编辑角色、默认/公开标志、权限 |

<DocsImage src="/images/modules/identity-roles.png" alt="Identity 角色管理页面" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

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

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/identity/users` | `Identity.UsersComponent` | 用户列表 |
| `/identity/roles` | `Identity.RolesComponent` | 角色列表 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpIdentity.Users` | 打开用户页 |
| `AbpIdentity.Users.Create` / `AbpIdentity.Users.Update` / `AbpIdentity.Users.Delete` | 对应用户操作 |
| `AbpIdentity.Users.ManagePermissions` | 用户权限对话框 |
| `AbpIdentity.Roles` | 打开角色页 |
| `AbpIdentity.Roles.Create` / `AbpIdentity.Roles.Update` / `AbpIdentity.Roles.Delete` | 对应角色操作 |
| `AbpIdentity.Roles.ManagePermissions` | 角色权限对话框 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| API 地址 | `apis.AbpIdentity.url` | 身份 API 宿主 |

权限对话框使用 `U` 加用户 ID，或 `R` 加角色名称。[身份管理 Pro](./identity-pro) 提供商业操作，并替代本页注册。

## 常见定制 {#customizations}

`IdentityConfigOptions` 为 Users 和 Roles 提供列、行操作、工具栏及新增/编辑字段。下面完整例子增加派生用户列和行命令，通过 `createIdentityRoutes(identityOptions)` 传入。

<<< ../../examples/users-extension.ts

把选项传给模块路由工厂。[列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)说明贡献者写法；整页调整使用[组件替换](/zh/customization/replacement)。
