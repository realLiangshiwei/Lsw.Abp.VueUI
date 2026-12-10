# 权限管理

## 用途与界面 {#screens}

权限管理提供用户、角色、客户端页面使用的授权对话框，以及文件使用的资源权限编辑器。授权对话框按分组显示权限，支持搜索，继承授权以只读状态展示。

<DocsImage src="/images/modules/permissions.png" alt="用户权限管理对话框" :width="1440" :height="1000" />

## 接入 {#integration}

在[共用宿主](./manual-integration)中安装包，从主入口导入 `AbpPermissionManagement`，在调用页面挂载。这里 `open` 是本地 ref，`role` 是选中行。

```bash
pnpm add @lsw-abpvue/permission-management
```

```vue
<AbpPermissionManagement
  v-model:visible="open"
  provider-name="R"
  :provider-key="role.name"
  :entity-display-name="role.name"
/>
```

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| 授权对话框，由调用页打开 | `PermissionManagement.PermissionManagementComponent` | 应用权限 |
| 资源权限对话框 | `PermissionManagement.ResourcePermissionsComponent` | 单个资源的访问权 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpIdentity.Users.ManagePermissions` | 身份用户调用页 |
| `AbpIdentity.Roles.ManagePermissions` | 身份角色调用页 |
| `OpenIddictPro.Application.ManagePermissions` | OpenIddict 客户端调用页 |
| `FileManagement.DirectoryDescriptor.ManagePermissions` / `FileManagement.FileDescriptor.ManagePermissions` | 目录 / 文件资源调用页 |

| 属性 / 提供者 | 值 |
| --- | --- |
| `providerName="U"` | `providerKey` 为用户 ID |
| `providerName="R"` | `providerKey` 为角色名称 |
| `providerName="C"` | 后端客户端提供者 key |
| `entityDisplayName` | 对话框标题 |

勾选子权限会选中父级，清除父级会清除后代；保存只提交变更的授权。

## 常见定制 {#customizations}

可按组件 key 替换任一对话框。资源权限使用 `AbpResourcePermissionManagement`，传入资源 name/key/display name，并导入 `@lsw-abpvue/permission-management/style.css`；主体及可选权限按资源加载。

文件的策略与资源能力组合见[文件管理](./file-management#permissions-configuration)。
