# Permission Management

## Purpose and screens {#screens}

Permission Management supplies grant dialogs used by user, role and client pages, plus a resource-permission editor used by files. The grant dialog groups permissions, supports search and shows inherited grants as read-only.

<DocsImage src="/images/modules/permissions.png" alt="User permission management" :width="1440" :height="1000" />

## Integration {#integration}

Install the package in the [shared host](./manual-integration), import `AbpPermissionManagement`, and mount it in the calling page. Here `open` is a local ref and `role` is the selected row.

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

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| Grant dialog; opened by its caller | `PermissionManagement.PermissionManagementComponent` | Application permissions |
| Resource-permission dialog | `PermissionManagement.ResourcePermissionsComponent` | Access to one resource |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpIdentity.Users.ManagePermissions` | Identity user caller |
| `AbpIdentity.Roles.ManagePermissions` | Identity role caller |
| `OpenIddictPro.Application.ManagePermissions` | OpenIddict client caller |
| `FileManagement.DirectoryDescriptor.ManagePermissions` / `FileManagement.FileDescriptor.ManagePermissions` | Directory / file resource caller |

| Prop / provider | Value |
| --- | --- |
| `providerName="U"` | `providerKey` = user ID |
| `providerName="R"` | `providerKey` = role name |
| `providerName="C"` | Backend client provider key |
| `entityDisplayName` | Dialog title |

Granting a child selects its parent; clearing a parent clears descendants. Save submits changed grants.

## Common customizations {#customizations}

Replace either dialog by its component key. Resource permissions use `AbpResourcePermissionManagement` with resource name/key/display name and require `@lsw-abpvue/permission-management/style.css`. Subjects and available permissions are loaded for that resource.

See [File Management](./file-management#permissions-configuration) for the file policy/capability combinations.
