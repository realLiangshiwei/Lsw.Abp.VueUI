<script setup>
import Example from '../examples/CustomizationActionsExample.vue';
</script>

# Customize row actions

Add a command for one user or replace an existing action while reusing the module’s editor.

## Result

<DocsImage src="/images/customization/row-action.png" alt="Local row actions using the Users contributor" :width="960" :height="620" />

## Replace Edit

This example shows Edit only for active users and calls the existing USERS_PAGE edit command. Save it as src/identity-options.ts.

<<< ../examples/user-actions.ts

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { userActions } from './identity-options';

const identityRoute = lazyRoutes('/identity', () =>
  import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes(userActions)),
);
```

Replace the existing Identity route and keep provideIdentityConfig.

## Open a details dialog

Copy the service and wrapper below. Adjust the wrapper’s service import, pass userDetails to createIdentityRoutes, and add BookStore::Details to localization. The wrapper keeps the original UsersPage and places the detail dialog beside it.

<<< ../examples/user-details.ts

<<< ../examples/UsersPageWithDetails.vue

Register the wrapper after module startup:

```ts
import { inject, provideAppInitializer, ReplaceableComponentsService } from '@lsw-abpvue/core';
import { IdentityComponents } from '@lsw-abpvue/identity';
import UsersPageWithDetails from './components/UsersPageWithDetails.vue';

export const detailsPage = provideAppInitializer(() => {
  inject(ReplaceableComponentsService).add({
    key: IdentityComponents.Users,
    component: UsersPageWithDetails,
  });
});
```

Save this initializer as `src/details-page.ts`, import `detailsPage` in main.ts and add it to the existing startup providers after Identity configuration.

## Action reference

EntityAction receives PropData with record and getInjected. Text is the stable action key; displayText changes the label. Permission and visible filter actions, icon sets its icon, and showOnlyIcon uses the localized text as its name.

To replace an action, remove its stable text key before inserting the new one. Use addBefore/addAfter for relative ordering. The invoked page command owns confirmation, busy state and refresh. Plain RowAction on an application table receives the record directly; see [GridActions](/components/grid-actions).

## Try it locally

<ClientOnly><DocsDemo :example="Example" note="Local data using the same contributors and component APIs." /></ClientOnly>

<details>
<summary>Complete local demonstration</summary>

<<< ../examples/CustomizationActionsExample.vue

</details>
