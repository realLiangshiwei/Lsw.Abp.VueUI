# Localization

Use a resource key such as `BookStore::Catalogue` in a Vue component to display a heading in the current language. Core loads translations from the ABP backend. When the language changes, components bound to those translations update automatically.

## Resources, keys and inheritance

| Syntax | Resolution |
| --- | --- |
| `BookStore::Catalogue` | Look up `Catalogue` in the `BookStore` resource |
| `::Catalogue` | Use the default resource named in `localization.defaultResourceName` |
| `Catalogue` | Display text without `::` as written |
| `_::Catalogue` | Display the text after `::` literally |

Use the resource names from the runtime configuration. The backend can return legacy `values` tables or resource objects with `texts` and `baseResources`. Local entries take precedence over inherited entries, and newer resource definitions take precedence over corresponding legacy values. Translations supplied by the frontend application override matching backend entries last.

## Add application texts

For a book catalogue, define `Catalogue` and `ResultCount` in the English `BookStore` resource. Keep translations shared by multiple clients on the backend, as in the [BookStore tutorial](/tutorials/book-store/localization). For labels used only by the Vue application, you can register them with `withLocalizations`.

<<< ../examples/localization-texts.ts

Pass the exported `catalogueTexts` to `provideAbpCore(withOptions({ environment }), catalogueTexts)`. With **English** selected, `BookStore::Catalogue` displays **Catalogue**. Passing `3` to `BookStore::ResultCount` replaces `{0}` and displays **3 books**.

To add translations at runtime, pass the same structure to `LocalizationService.addLocalization(entries)`. Later entries override matching keys in the same resource and culture. Supply only the keys you want to change.

## Read translations in a component

```ts
import { computed } from 'vue';
import { useLocalization } from '@lsw-abpvue/core';

const localization = useLocalization();
const title = localization.tr('BookStore::Catalogue');
const options = computed(() => [
  { value: 0, label: localization.t('BookStore::Enum:BookType.0') },
]);
const switchToEnglish = () => localization.setLanguage('en');
```

- In a template, use `$t('BookStore::ResultCount', count)` to display the count. Positional parameters such as `{0}` and `{1}` let each translation choose its own word order.
- `t` returns a string at the time of the call. Wrap the options array in `computed` to refresh labels when the language changes.
- `tr` returns a `ComputedRef`. Bind `title` in the template to keep the heading up to date.

Vue escapes the result as ordinary text. Use components for rich content. Some components accept a `LocalizationParam` with a `defaultValue`. Others accept a resource key or translated text. Check the component’s API for the expected input.

## Switch languages

Call `switchToEnglish()` from the example to return to English. The backend lists enabled languages in `localization.languages`. Adding translations alone does not enable a language. Use the exact culture name the backend returns, such as `en`.

::: details Optional exercise — Switch between English and Simplified Chinese

Run this component in an application connected to a backend with both `en` and `zh-Hans` enabled. Sign in if required. The culture names `zh`, `zh-CN` and `zh-Hans` are distinct.

<<< ../examples/LocalizationExample.vue

Start in **English** and click **Switch to zh-Hans**. Check that the heading and the count change together. Click **Switch to en** to return to English.

:::

`setLanguage` saves the selection for the session, loads backend resources and optional frontend locale files, waits for third-party locale registration and notifies listeners. The application layout can stay mounted.

## Module texts and optional backend resources

Built-in modules use their own backend resources. Some also require entries in the application’s default resource. The CLI adds entries for selected modules only and keeps existing translations. If you generated only the frontend or skipped backend configuration, follow the [manual localization steps](/modules/manual-integration#module-localization).

## Optional locale files and third-party libraries

With `withOptions({ environment, uiLocalization: { enabled: true } })`, switching to English loads `/assets/localization/en.json` if it exists. Group the translations by resource name.

```json
{
  "BookStore": {
    "Catalogue": "Catalogue",
    "ResultCount": "{0} books"
  }
}
```

Set `uiLocalization.basePath` to change the default directory. Configure the server to return JSON at this path. If the file is missing or unreadable, backend resources and translations registered by the app remain available.

- Use `withRegisterLocale` for asynchronous locale registration in a third-party library. Native `Intl` formatting needs no registration.
- `onLanguageChange` returns an unsubscribe function. Call it when the component unmounts or the service is destroyed.
- `findKey(resourceNames, keys, fallback?)` finds an available key for a metadata-driven label.

Selecting the culture already reported by the backend skips reloading. Provide frontend labels required at startup with `withLocalizations`. To initialize a library at startup, await `LocalizationService.registerLocale(culture)` once configuration is available. This runs the registered callback without fetching translations or changing the selected language.

## Troubleshoot translations and formatting

`currentLang` uses the session choice, then the backend’s current culture, then an empty string. A custom language menu should wait for `setLanguage` to finish and show loading and error states.

If a label displays a key such as `ResultCount`, check the culture, resource, key and returned JSON, then review inheritance and overrides. When a translation is missing, APIs that support `defaultValue` use the supplied fallback or return the key suffix. Development warnings cover unknown resources and unresolved default resources. Individual missing keys may produce no warning.

Basic Theme updates text direction when the language changes. Custom layouts should also update direction. Check titles, options, dialogs and right-to-left navigation after switching. See [dates and time zones](/utilities/dates) and [Language Management](/modules/language-management).
