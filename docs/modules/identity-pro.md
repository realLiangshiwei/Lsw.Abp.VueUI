# Identity Management Pro

## Purpose and screens {#screens}

Identity Management Pro extends user and role management with invitations, bulk import and export, and account actions. Administrators can also manage organization units, claim types and sessions, and review security logs.

| Screen | UI behavior |
| --- | --- |
| Users | Advanced filters, find/import/export, role/organization assignment, account operations |
| Organization units | Tree, selected-node members/roles, move node or all members |
| Roles and claims | Roles, permissions and claim definitions; static roles retain their names and cannot be deleted |

<DocsImage src="/images/organization-units.png" alt="VueDemo organization units with example data" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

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

This example registers Setting Management for the Identity settings. To view entity history, [configure Audit Logging](./audit-logging#integration) and mount `EntityHistoryHost`.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| `/identity/users` | `Identity.UsersComponent` | Users |
| `/identity/roles` | `Identity.RolesComponent` | Roles |
| `/identity/claim-types` | `Identity.ClaimsComponent` | Claim definitions |
| `/identity/organization-units` | `Identity.OrganizationUnitsComponent` | Organization tree |
| Selected organization members | `Identity.OrganizationMembersComponent` | Member table |
| Selected organization roles | `Identity.OrganizationRolesComponent` | Role table |
| `/identity/security-logs` | `Identity.SecurityLogs` | Security logs |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpIdentity.Users` / `AbpIdentity.Roles` | User / role list; Create, Update, Delete suffixes for CRUD |
| `AbpIdentity.Users.ManagePermissions` / `AbpIdentity.Roles.ManagePermissions` | User / role grants |
| `AbpIdentity.Users.Update.ManageRoles` / `AbpIdentity.Users.Update.ManageOU` | Role / organization fields in user editor |
| `AbpIdentity.Users.ViewDetails` / `AbpIdentity.Users.Import` / `AbpIdentity.Users.Export` / `AbpIdentity.Users.Impersonation` | User detail / import / export / impersonation |
| `AbpIdentity.ClaimTypes` | Claim definitions; Create, Update, Delete suffixes for editing |
| `AbpIdentity.OrganizationUnits` | Organization page |
| `AbpIdentity.OrganizationUnits.ManageOU` | Create/rename/delete/move nodes and bulk-member operation |
| `AbpIdentity.OrganizationUnits.ManageMembers` / `AbpIdentity.OrganizationUnits.ManageRoles` | Individual member / role assignments |
| `AbpIdentity.SecurityLogs` / `AbpIdentity.Sessions` | Logs / user sessions |
| `AbpIdentity.SettingManagement` | Identity settings category |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `Identity.TwoFactor` | `Optional` for user 2FA administration |
| Setting | `Abp.Identity.TwoFactor.Behaviour` | `Optional` for that operation |
| Tenant context | `multiTenancy.userSharingStrategy` | Value 1 restricts host-level account operations in tenants and enables shared-user invitations |
| API address | `apis.AbpIdentity.url` | Commercial Identity API host |

### Operation details

- You cannot lock or delete your own account. You can lock an account only if lockout is enabled, and unlock it only if it is locked.
- In the organization tree, **Move** changes the parent unit. **Move all users** opens the member reassignment dialog.
- Exports use the current user list filters. Imports show the server’s processing result and any failed rows.

## Common customizations {#customizations}

| Target | Contributors |
| --- | --- |
| Users / Roles / Claims | Columns, row actions, toolbar, create/edit fields |
| Organization Units | Tree toolbar and create/edit fields |
| Organization Members / Roles | Columns and row actions |
| Security Logs | Columns, row actions and toolbar |

The complete column example uses `IdentityUserDto` from the Pro proxy. Add `FullName` to the default application resource and pass `proUserColumns` to `createIdentityProRoutes(proUserColumns)`.

<<< ../examples/pro-user-columns.ts

In a custom action, use `data.getInjected(...)` to access `IDENTITY_PRO_USERS_PAGE`, `IDENTITY_PRO_ROLES_PAGE`, `ORGANIZATION_UNITS_PAGE` or `IDENTITY_PRO_SECURITY_LOGS_PAGE`. Organization Units offers `move(unit)` and `moveAllUsers(unit)`. Security Logs offers `filter(field, value)` and `viewDetails(record)`.

See the examples for [table columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields). To replace the entire page, see [component replacement](/customization/replacement).
