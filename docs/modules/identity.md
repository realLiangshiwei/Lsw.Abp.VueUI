# Identity Management

## Purpose and screens {#screens}

Use Identity Management to manage users and roles, assign roles to users and grant permissions from either list.

<DocsImage src="/images/modules/identity-users.png" alt="The Identity Users page" :width="1440" :height="1000" />

| Screen | Common operations |
| --- | --- |
| Users | Search, create, edit, delete, assign roles, permissions |
| Roles | Create/edit roles, default/public flags, permissions |

<DocsImage src="/images/modules/identity-roles.png" alt="The Identity Roles page" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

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

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| `/identity/users` | `Identity.UsersComponent` | User directory |
| `/identity/roles` | `Identity.RolesComponent` | Role directory |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AbpIdentity.Users` | Open Users |
| `AbpIdentity.Users.Create` / `AbpIdentity.Users.Update` / `AbpIdentity.Users.Delete` | Create, update or delete a user |
| `AbpIdentity.Users.ManagePermissions` | User permission dialog |
| `AbpIdentity.Roles` | Open Roles |
| `AbpIdentity.Roles.Create` / `AbpIdentity.Roles.Update` / `AbpIdentity.Roles.Delete` | Create, update or delete a role |
| `AbpIdentity.Roles.ManagePermissions` | Role permission dialog |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| API address | `apis.AbpIdentity.url` | Identity API host |

The permission dialog uses provider `U` with the user ID or `R` with the role name. For the commercial Identity module, register [Identity Pro](./identity-pro) instead.

## Common customizations {#customizations}

Use `IdentityConfigOptions` to customize columns, row actions, toolbars and form fields for users and roles. This example adds a display name column and a row action that shows the username. Pass the options to `createIdentityRoutes(identityOptions)`.

<<< ../examples/users-extension.ts

See the examples for [table columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields). To replace the entire page, see [component replacement](/customization/replacement).
