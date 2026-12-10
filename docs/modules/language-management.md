# Language Management Pro

## Purpose and screens {#screens}

Language Management maintains available backend languages and localized text overrides. Languages has culture/UI culture, display name, enabled state and default-language actions. Language texts displays source and target values for the selected language/resource.

Select the target culture and resource before editing a text. Saved overrides are read by the application localization service after its texts refresh.

<DocsImage src="/images/modules/language-texts.png" alt="Source and translated language texts" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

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

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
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

Keep culture identifiers such as `zh-Hans` identical to the backend language list. Display names can be translated independently.

## Common customizations {#customizations}

`LanguageManagementConfigOptions` exposes five contributor maps with `LanguageDto` and `LanguageTextDto`. Pass options to `createLanguageManagementRoutes(options)`; use language form contributions for language fields and text edit contributions for overrides.

The [localization guide](/concepts/localization) covers resource inheritance and runtime refresh. Use a contributor to change a displayed column or label, and the module service to save an override.

Pass options to the module route factory. [Columns](/customization/table-columns), [row actions](/customization/entity-actions), [toolbars](/customization/toolbar-actions) and [form fields](/customization/form-fields) explain contributor syntax. Whole-page changes use [component replacement](/customization/replacement).
