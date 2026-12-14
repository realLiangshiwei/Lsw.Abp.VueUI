# Language Management Pro

## Purpose and screens {#screens}

Administrators can enable languages, choose a default language and edit translations for a resource. Compare each translation with the source text as you edit.

The example below uses **English** as the source language. Select a target language and resource, then translate each English entry. The localization service picks up saved overrides when it refreshes the texts.

<DocsImage src="/images/modules/language-texts.png" alt="Source and translated language texts" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

```bash
pnpm add @lsw-abpvue/language-management
```

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideLanguageManagementConfig } from '@lsw-abpvue/language-management/config';

const providers = [provideLanguageManagementConfig()];
const routes = [
  lazyRoutes('/language-management', () =>
    import('@lsw-abpvue/language-management').then(module => module.createLanguageManagementRoutes()),
  ),
];
```

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| `/language-management/languages` | `LanguageManagement.LanguagesComponent` | Languages |
| `/language-management/texts` | `LanguageManagement.LanguageTextsComponent` | Text overrides |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `LanguageManagement.Languages` | Language list |
| `LanguageManagement.Languages.Create` / `LanguageManagement.Languages.Edit` / `LanguageManagement.Languages.Delete` | Language CRUD |
| `LanguageManagement.Languages.ChangeDefault` | Change default language |
| `LanguageManagement.LanguageTexts` | Text list |
| `LanguageManagement.LanguageTexts.Edit` | Edit text override |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `LanguageManagement.Enable` | Absent allowed; case-insensitive false disables |
| API address | `apis.LanguageManagement.url` | Language API host |

The Languages page lets you set the culture, UI culture and display name. Keep identifiers such as `en` and `zh-Hans` identical to those in the backend language list. You can translate the display name independently.

## Common customizations {#customizations}

`LanguageManagementConfigOptions` exposes five contributor maps with `LanguageDto` and `LanguageTextDto`. Pass options to `createLanguageManagementRoutes(options)`; use language form contributions for language fields and text edit contributions for overrides.

The [localization guide](/concepts/localization) covers resource inheritance and runtime refresh. Use a contributor to change a displayed column or label, and the module service to save an override.

See the examples for [table columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields). To replace the entire page, see [component replacement](/customization/replacement).
