<script setup>
import Example from '../examples/CustomizationWrapperExample.vue';
</script>

# Wrap or replace a component

Use a wrapper to add content around a built-in page, or provide a replacement when the page needs a different structure.

## Result

<DocsClip src="/media/customization/page-wrapper.webm" poster="/images/customization/page-wrapper.png" label="Switching between the original table and a registered page wrapper" :width="960" :height="620" />

This local table preview uses Original page and Add notice to switch the registered component; the steps below apply the same pattern to the real Users page.

## Add a notice above Users

Save this as src/components/UsersPageWithNotice.vue. It imports the original UsersPage directly and retains its list and editor.

<<< ../examples/UsersPageWithNotice.vue

Add BookStore::UsersNotice and register the wrapper after module defaults:

```ts
import { inject, provideAppInitializer, ReplaceableComponentsService } from '@lsw-abpvue/core';
import { IdentityComponents } from '@lsw-abpvue/identity';
import UsersPageWithNotice from './components/UsersPageWithNotice.vue';

export const replaceUsers = provideAppInitializer(() => {
  inject(ReplaceableComponentsService).add({
    key: IdentityComponents.Users,
    component: UsersPageWithNotice,
  });
});
```

Save the initializer as src/replace-users.ts, import replaceUsers in main.ts and add it to the existing startup providers after Identity configuration. Keep the existing Identity route.

## Build a replacement with the same extension points

This alternative owns the list/editor and provides USERS_PAGE commands used by default actions. It loads full user/role details, saves roleNames and concurrencyStamp, and opens Permission Management.

<<< ../examples/UsersReplacement.vue

Save as UsersReplacement and use it in the same registry initializer. Retain the Identity config/routes and Permission Management dependency. The route supplies the assembled extension lists; the replacement supplies its page state and commands.

## Replace one theme control

```ts
import { provideThemeComponents } from '@lsw-abpvue/theme-shared';
import MyDatePicker from './components/MyDatePicker.vue';

const datePickerOverride = provideThemeComponents({ AbpDatePicker: MyDatePicker });
```

Register `datePickerOverride` after the theme provider. Implement the [DatePicker](/components/date-picker) props, events and slots in `MyDatePicker`. Use `provideThemeComponents` for shared controls and `ReplaceableComponentsService` for pages and layout components.

## Choose an extension point

| Change | Use |
| --- | --- |
| Field, column or command | Contributor |
| Cell/control in one page | Slot |
| Extra surrounding content | Wrapper |
| Different page workflow | Full replacement |
| Maintain the package implementation in the app | [Copy package source](/guide/source-code) |

See [extensions](/concepts/extensions) for contributor registration and [themes](/concepts/themes) for the control registry.

## Try it locally

<ClientOnly><DocsDemo :example="Example" note="Local table using the replacement registry." /></ClientOnly>

<details>
<summary>Complete local demonstration</summary>

<<< ../examples/CustomizationWrapperExample.vue

</details>
