# Current user

CurrentUserService and useCurrentUser expose the identity returned in application configuration. Use their computed values for user labels and identity-aware page state.

## Read the service

```ts
import { computed } from 'vue';
import { useCurrentUser } from '@lsw-abpvue/core';

const current = useCurrentUser();
const user = current.user;
const authenticated = current.isAuthenticated;
const roles = current.roles;
const displayName = computed(() => user.value.userName ?? '');
const impersonating = current.isImpersonating;
```

Obtain the service synchronously in setup. All four public properties are computed references: `user`, `isAuthenticated`, `roles` and `isImpersonating`. Use `.value` in script; templates unwrap refs. Derived labels should remain computed so login/logout and configuration refresh update them.

## Anonymous and authenticated descriptions

Anonymous configuration is valid. Common boolean fields and roles are normalized to false/empty values, but fields such as id and username may be absent. Do not construct a profile URL or make an id-scoped request until the id is present.

The user's fields describe framework identity, not a complete business profile. A business application may require additional domain data with its own loading/error state. Do not add those fields to the framework snapshot and assume a later refresh will preserve them.

## Roles, policies and impersonation

Role names are useful as identity metadata; they are not a permission algorithm. The backend can grant/deny policies through mechanisms beyond a role label. Use [PermissionService](/concepts/permissions) for actual UI policy conditions.

`isImpersonating` indicates an impersonator user id in the current description. It does not grant impersonation rights or start/stop impersonation. Those operations belong to supported Account PRO/backend workflows, which validate the candidate session and refresh framework state. Never imitate them by changing the current-user object locally.

## Refresh after user changes

Authentication flows coordinate configuration refresh. After a custom operation changes the current user's effective claims, name or policies, await `ConfigStateService.refreshAppState()` when those values are returned by the backend. A profile editor can also own more detailed Account profile state; refreshing one does not automatically replace every independent profile DTO.

Changing another user's record as an administrator is not a reason to replace the administrator's current-user snapshot. Select the state owner and identity whose information actually changed.

## Identity changes

When user or tenant changes, clear user-specific drafts and cancel pending reads. Check the owning identity/revision before publishing a result that can outlive the transition. [Request lifecycle](/utilities/requests) shows this pattern.

Use Account profile services for profile editing and ConfigStateService.refreshAppState for effective user/claim changes. [Authentication](/guide/authentication) covers restoring the session.
