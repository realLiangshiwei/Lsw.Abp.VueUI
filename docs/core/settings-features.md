# Settings and features

Settings describe effective preferences/configuration; features describe capabilities and quotas. Their reading services consume the current application configuration and update reactively. They do not define backend values, select administration scopes or persist changes.

## Choose the correct mechanism

| Question | Mechanism | Example |
| --- | --- | --- |
| Which effective preference applies? | Setting | Default language or timezone |
| Is a tenant capability enabled? | Boolean feature | Printing enabled |
| What quota applies? | String/numeric feature | Printing quota |
| Does the entire solution include a capability? | Global feature | Optional backend subsystem |
| May this user perform an operation? | Policy | Print books |

These conditions may be combined but are not synonyms. Backend setting providers can resolve defaults, host, tenant or user values; the frontend reads the effective result. It does not reimplement that inheritance by guessing from a role or tenant name.

## Reactive setting and feature reads

```ts
import { computed } from 'vue';
import { useFeature, useSetting } from '@lsw-abpvue/core';

const settings = useSetting();
const features = useFeature();
const language = settings.get('Abp.Localization.DefaultLanguage');
const enabled = features.isEnabled('BookStore.Printing');
const rawQuota = features.get('BookStore.PrintingQuota');
const quota = computed(() => {
  if (rawQuota.value === undefined) return undefined;
  const value = Number(rawQuota.value);
  return Number.isFinite(value) ? value : undefined;
});
```

The BookStore names require corresponding backend definitions. Each read returns a ComputedRef; keep that ref or derive another computed value. Existing reads update after a configuration refresh, with no need to create another service instance.

## Complete reading contract

| API | Result and meaning |
| --- | --- |
| `SettingService.get(name)` | Effective string or undefined |
| `SettingService.getBoolean(name)` | Case-insensitive string `true` is true; otherwise false |
| `SettingService.getAll(keyword?)` | Key/value object, optional case-sensitive key-substring filter |
| `FeatureService.get(name)` | Effective feature string or undefined |
| `FeatureService.isEnabled(name)` | Same boolean-string conversion |
| `FeatureService.isGlobalEnabled(name)` | Membership in the global enabled-feature set |

The return types are computed refs. Keys are case-sensitive and independent of display labels. A missing string remains undefined; a missing boolean check is false.

## Boolean values, quotas and inherited defaults

Do not use JavaScript `Boolean(raw)` for backend boolean strings: `"false"` is truthy. A quota of `"0"` is a real value and differs from absence. Validate numeric conversion, units and special unlimited values according to the backend definition; the generic service cannot choose those semantics for you.

An administrator editing tenant A while operating in host context must use tenant A's management API/definition values, not the host's effective values from SettingService/FeatureService. Effective-value reads and administration DTOs serve different contexts.

## Combine capability and authorization

Use a computed value to combine the required feature and PermissionService.isGranted(policy). Compare numeric quotas with the operation’s requirement; include a global feature when the backend capability uses one. Bind the same conditions to menus, actions and route availability.

## Save through the appropriate API

Use Setting Management or Feature Management for supported administration operations, or a generated business service for custom settings. These reading services intentionally expose no generic `set`. Changes may require a provider/scope, definition metadata, validation and a backend persistence operation.

After changing the active session's effective values, await `ConfigStateService.refreshAppState()`. Editing another scope may leave the active host configuration unchanged; that is expected. Reset operations normally remove an override so inheritance can apply rather than copying the current default into a permanent override.

## Definition scope and refresh

Read effective values for the same user/tenant as the page and await configuration refresh after saving that scope. Definition visibility and provider inheritance determine what reaches the client. See [global features](/core/global-features) and [state](/concepts/state).
