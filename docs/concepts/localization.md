# Localization

Localization connects stable resource keys with culture-specific text. Core reads the backend's resource definitions and effective culture; Vue components render translated values reactively. Translation, choosing an enabled language, date/number formatting and text direction are related but separate responsibilities.

## Resources, keys and inheritance

A resource groups keys, such as `BookStore`; the culture selects that resource's text set. `Resource::Key` selects an explicit resource. `::Key` selects `localization.defaultResourceName` from application configuration. A string without `::` passes through as text. `_::Text` explicitly treats the suffix as literal text.

The backend can provide older `values` tables and resource objects containing `texts` and `baseResources`. Core flattens inheritance, with resource-owned texts overriding base resources and newer resource definitions overriding corresponding legacy values. Application-provided texts are then merged key by key over remote texts. Resource naming must match the runtime contract, not the npm package name.

## Translate reactive interface text

```ts
import { computed } from 'vue';
import { useLocalization } from '@lsw-abpvue/core';

const localization = useLocalization();
const title = localization.tr('BookStore::Catalogue');
const options = computed(() => [
  { value: 0, label: localization.t('BookStore::Enum:BookType.0') },
]);
const changeLanguage = () => localization.setLanguage('zh-Hans');
```

`$t(key, ...params)` is available in templates after Core setup. `t` returns a string at the time of the call; `tr` returns a ComputedRef. A computed options array recreates translated labels when culture/texts change. Translating once into a module-level constant freezes that value.

Use `{0}`, `{1}` placeholders with positional parameters rather than joining translated sentence fragments. Text output is escaped as ordinary Vue text. Rich display belongs in a component, not in backend HTML inserted into a label. Some contracts accept `LocalizationParam` with `defaultValue`; others accept a string key or already translated text, so check the component/action contract.

## Run a complete localized page

<<< ../examples/LocalizationExample.vue

This application example requires a running backend with `en` and `zh-Hans` enabled. Use the exact culture names in `localization.languages`; `zh`, `zh-CN` and `zh-Hans` are not interchangeable configuration aliases. The example belongs in an authenticated application as needed, not an offline widget preview.

Language selection persists the session choice, loads localization through the backend endpoint, loads optional application culture files, awaits registered locale integration and notifies listeners. The application layout need not be destroyed/recreated merely to update text.

## Add application texts

<<< ../examples/localization-texts.ts

Pass the exported `catalogueTexts` feature to `provideAbpCore(withOptions({ environment }), catalogueTexts)`. Backend-shared business terminology normally belongs in backend resources; application-only labels can ship with the frontend. `LocalizationService.addLocalization(entries)` adds runtime entries using the same resource/culture shape. Later application entries override earlier ones for the same resource/key.

Do not copy the entire backend dictionary just to change one label. Use an explicit override for the intended culture. Adding a frontend translation does not create a backend resource or enable a language in its language-management list.

## Module texts and optional backend resources

Built-in module labels primarily use their official backend resources. Some Vue-specific module text uses additional namespaced keys in the application's default resource. The CLI template declares which selected modules need these additions, merges only those modules' texts, and preserves existing backend translations.

When backend configuration is deliberately skipped or only a frontend is generated, the CLI delivers selected backend-input JSON under `.abpvue/backend-localization`, with merge instructions. They are not public frontend dictionaries. Merge them into the backend's effective default resource, build/restart and verify the localization response. Do not install all PRO texts for an OSS application or confuse a missing resource with a request to create a frontend English fallback.

## Optional culture files and library integration

`withOptions({ environment, uiLocalization: { enabled: true, basePath: '/assets/localization' } })` loads `{basePath}/{culture}.json`; the default base path is `/assets/localization`. A file maps resource names to text objects. Missing/unreadable files are ignored, leaving backend/provided resources available. Serve JSON rather than an SPA HTML fallback.

`withRegisterLocale` supplies asynchronous culture registration for a third-party library. Native Intl formatting does not need such registration. `onLanguageChange` returns an unsubscribe function; use component/service cleanup. `findKey(resourceNames, keys, fallback?)` selects an existing key for later translation, which is useful for metadata-driven labels. It does not create missing text.

The language-change workflow skips when the backend configuration already reports the requested culture. Selecting the current language is therefore not a force-reload operation for optional culture files or third-party registration. Use `withLocalizations` for frontend texts required at startup; a host that needs initial library setup can explicitly await `LocalizationService.registerLocale(culture)` after configuration is available. That method runs the registered integration; it does not fetch texts or change the selected language.

`currentLang` prefers the session choice, then the backend's current culture, then an empty string. `languages` reflects the backend's advertised language list; adding a provided culture dictionary does not extend that list. `setLanguage` changes the choice and awaits its active loading work. Keep a language selector's pending/error state so a failed culture request is visible and repeated choices do not create confusing overlapping transitions.

## Fallback, direction and diagnostics

Without a matching text, the localizer uses an explicit defaultValue where supported or the text-key suffix. An unresolved default resource and unknown resource produce development warnings; not every missing individual key is a warning. Treat visible key text as a diagnostic, not as an acceptable final UI.

Basic Theme follows culture direction; custom layouts must preserve direction/language updates. Test translated options, document titles, dialogs and RTL navigation after switching. Check exact culture/resource/key, inheritance, active overrides and actual localization JSON before editing labels. Date semantics are covered in [dates and timezone](/utilities/dates); language editing UI is covered by the Language Management module.
