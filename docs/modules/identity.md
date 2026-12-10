# Identity Management

## Purpose and screens {#screens}

Identity manages OSS users and roles. The user editor loads role choices and user details, then saves profile fields and role membership. User and role rows open their own permission dialogs.

<DocsImage src="/images/modules/identity-users.png" alt="The Identity Users page" :width="1440" :height="1000" />

| Screen | Common operations |
| --- | --- |
| Users | Search, create, edit, delete, assign roles, permissions |
| Roles | Create/edit roles, default/public flags, permissions |

<DocsImage src="/images/modules/identity-roles.png" alt="The Identity Roles page" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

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

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/identity/users` | `Identity.UsersComponent` | User directory |
| `/identity/roles` | `Identity.RolesComponent` | Role directory |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpIdentity.Users` | Open Users |
| `AbpIdentity.Users.Create` / `AbpIdentity.Users.Update` / `AbpIdentity.Users.Delete` | Corresponding user command |
| `AbpIdentity.Users.ManagePermissions` | User permission dialog |
| `AbpIdentity.Roles` | Open Roles |
| `AbpIdentity.Roles.Create` / `AbpIdentity.Roles.Update` / `AbpIdentity.Roles.Delete` | Corresponding role command |
| `AbpIdentity.Roles.ManagePermissions` | Role permission dialog |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| API address | `apis.AbpIdentity.url` | Identity API host |

Permission dialogs use provider `U` with the user ID or provider `R` with the role name. [Identity Pro](./identity-pro) adds commercial operations and replaces this page registration.

## Common customizations {#customizations}

`IdentityConfigOptions` supports columns, row actions, toolbar actions and create/edit fields for Users and Roles. The complete example adds a derived user column and a row command. Pass `identityOptions` to `createIdentityRoutes(identityOptions)`.

<<< ../examples/users-extension.ts

Pass options to the module route factory. [Columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields) explain contributor syntax. Whole-page changes use [component replacement](/customization/replacement).
