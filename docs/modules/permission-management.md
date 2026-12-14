# Permission Management

## Purpose and screens {#screens}

Administrators can grant permissions to users, roles and clients, or control access to individual resources such as files. The dialog groups permissions, supports search and shows inherited grants as read-only.

<DocsImage src="/images/modules/permissions.png" alt="User permission management" :width="1440" :height="1000" />

## Integration {#integration}

Install the package in the [host application](./manual-integration). Import `AbpPermissionManagement` from the package root and mount it on the page that grants permissions. Here `open` is a local `ref` and `role` is the selected role.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| Grant dialog; opened by its caller | `PermissionManagement.PermissionManagementComponent` | Application permissions |
| Resource-permission dialog | `PermissionManagement.ResourcePermissionsComponent` | Access to one resource |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpIdentity.Users.ManagePermissions` | Manage user permissions |
| `AbpIdentity.Roles.ManagePermissions` | Manage role permissions |
| `OpenIddictPro.Application.ManagePermissions` | Manage OpenIddict client permissions |
| `FileManagement.DirectoryDescriptor.ManagePermissions` / `FileManagement.FileDescriptor.ManagePermissions` | Manage folder or file permissions |

| Prop / provider | Value |
| --- | --- |
| `providerName="U"` | `providerKey` = user ID |
| `providerName="R"` | `providerKey` = role name |
| `providerName="C"` | Backend client provider key |
| `entityDisplayName` | Dialog title |

Selecting a child permission selects its parent. Clearing a parent clears its descendants. Saving submits only the grants that changed.

## Common customizations {#customizations}

You can replace either dialog by its component key. For `AbpResourcePermissionManagement`, supply the resource name, key and display name, and import `@lsw-abpvue/permission-management/style.css`. The dialog loads the subjects and available permissions for that resource.

See [File Management](./file-management#permissions-configuration) for the file policy/capability combinations.
