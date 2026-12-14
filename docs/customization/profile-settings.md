# Add profile and settings tabs

Add a Contact panel to My account and a Printing category to Settings. Each panel is an ordinary Vue component registered with its host.

## Result

<DocsImage src="/images/customization/profile-tab.png" alt="A custom Contact profile tab" :width="1440" :height="1000" />

## 1. Create the profile panel

Save as src/components/ContactProfileTab.vue. It uses the Account profile API to edit phoneNumber and updates ManageProfileStateService with the returned profile.

<<< ../examples/ContactProfileTab.vue

## 2. Create the settings panel

Install PrintingSettingsAppService from [the teaching backend](/development/example-backend), then save this as src/components/PrintingTab.vue. It stores copies per user with a value from 1 to 20.

<<< ../examples/PrintingTab.vue

## 3. Register both panels

Save the following code as `src/custom-tabs.ts` and adjust the component imports. Add `customTabs` after the module and default tab providers. Keep the existing account and settings routes. Retain `provideManageProfileTabs` for the open-source Account module. Account Pro registers its own defaults. Add the localization keys `BookStore::Contact` and `BookStore::Printing`.

<<< ../examples/custom-tabs.ts

## Tab options and refresh

Name is the stable key, text is the label, order sorts siblings and parentName groups settings. RequiredPolicy/visible/invisible control availability. Use patch(name, changes) and remove([name]) to update the registry.

The local profile host remounts the selected panel. Settings caches panels with KeepAlive; add these hooks to PrintingTab for dirty tracking and clean-panel refresh on return:

```ts
import { useSettingDraft, useSettingTabRefresh } from '@lsw-abpvue/setting-management/config';

useSettingDraft(() => form.dirty);
useSettingTabRefresh(() => {
  if (!form.dirty) return load();
});
```

ManageProfileTabsService serves `/account/manage`; SettingTabsService serves `/setting-management`. The local My account destination is selected by the Account config provider.
