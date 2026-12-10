# Identity Management Pro

## Purpose and screens {#screens}

Identity Pro manages commercial users, roles, claim types, organization units, security logs and user sessions. It adds import/export, invitations and privileged account operations to the OSS user/role UI.

| Screen | UI behavior |
| --- | --- |
| Users | Advanced filters, find/import/export, role/organization assignment, account operations |
| Organization units | Tree, selected-node members/roles, move node or all members |
| Roles and claims | Roles, permissions and claim definitions; static roles retain their names and cannot be deleted |

<DocsImage src="/images/organization-units.png" alt="VueDemo organization units with example data" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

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

The example includes Setting Management for the Identity settings category. Entity-history actions additionally use the [Audit Logging host](./audit-logging#integration).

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

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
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

Lock excludes the current user and requires lockout enabled; Unlock requires a currently locked account. Delete excludes the current user. Organization Move changes the tree parent, while Move all users opens the member reassignment dialog. User exports use applied list filters; imports retain the server processing result and failed rows.

## Common customizations {#customizations}

| Target | Contributors |
| --- | --- |
| Users / Roles / Claims | Columns, row actions, toolbar, create/edit fields |
| Organization Units | Tree toolbar and create/edit fields |
| Organization Members / Roles | Columns and row actions |
| Security Logs | Columns, row actions and toolbar |

The complete column example uses `IdentityUserDto` from the Pro proxy. Add `FullName` to the default application resource and pass `proUserColumns` to `createIdentityProRoutes(proUserColumns)`.

<<< ../examples/pro-user-columns.ts

Contributed actions resolve `IDENTITY_PRO_USERS_PAGE`, `IDENTITY_PRO_ROLES_PAGE`, `ORGANIZATION_UNITS_PAGE` or `IDENTITY_PRO_SECURITY_LOGS_PAGE` through `data.getInjected(...)`. The organization commands include `move(unit)` and `moveAllUsers(unit)`; security-log commands include `filter(field, value)` and `viewDetails(record)`.

Pass options to the module route factory. [Columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields) explain contributor syntax. Whole-page changes use [component replacement](/customization/replacement).
