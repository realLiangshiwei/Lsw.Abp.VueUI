# 权限管理

## 用途与界面 {#screens}

管理员可以给用户、角色或客户端授予权限，也可以单独设置文件等资源的访问权限。授权对话框按组显示权限，支持搜索，继承的权限只读。

<DocsImage src="/images/modules/permissions.png" alt="用户权限管理对话框" :width="1440" :height="1000" />

## 接入 {#integration}

在[已有应用](./manual-integration)中安装以下依赖，从包的主入口导入 `AbpPermissionManagement`，再将它放到需要授权的页面。示例中的 `open` 是本地 `ref`，`role` 是所选角色。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| 授权对话框，由调用页打开 | `PermissionManagement.PermissionManagementComponent` | 应用权限 |
| 资源权限对话框 | `PermissionManagement.ResourcePermissionsComponent` | 单个资源的访问权 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AbpIdentity.Users.ManagePermissions` | 管理用户权限 |
| `AbpIdentity.Roles.ManagePermissions` | 管理角色权限 |
| `OpenIddictPro.Application.ManagePermissions` | 管理 OpenIddict 客户端权限 |
| `FileManagement.DirectoryDescriptor.ManagePermissions` / `FileManagement.FileDescriptor.ManagePermissions` | 管理目录或文件权限 |

| 属性 / 提供者 | 值 |
| --- | --- |
| `providerName="U"` | `providerKey` 为用户 ID |
| `providerName="R"` | `providerKey` 为角色名称 |
| `providerName="C"` | 后端客户端提供者的键 |
| `entityDisplayName` | 对话框标题 |

勾选子权限会自动选中父权限，取消父权限会同时取消所有下级权限。保存时只提交有变化的授权。

## 常见定制 {#customizations}

两个对话框都可以通过组件键替换。使用 `AbpResourcePermissionManagement` 时，传入资源名称、资源键和显示名称，并导入 `@lsw-abpvue/permission-management/style.css`。对话框会加载该资源的授权对象和可选权限。

文件的策略与资源能力组合见[文件管理](./file-management#permissions-configuration)。
