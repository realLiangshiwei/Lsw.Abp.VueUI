# Text Template Management Pro

## Purpose and screens {#screens}

Administrators can edit the contents of templates defined on the backend or restore the defaults. The list shows each template’s rendering engine, layout and localization mode.

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

```bash
pnpm add @lsw-abpvue/text-template-management
```

```ts
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideTextTemplateManagementConfig } from '@lsw-abpvue/text-template-management/config';

const providers = [provideTextTemplateManagementConfig()];
const routes = [
  lazyRoutes('/text-template-management', () =>
    import('@lsw-abpvue/text-template-management').then(module => module.createTextTemplateManagementRoutes()),
  ),
];
```

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
| --- | --- | --- |
| `/text-template-management/text-templates` | `TextTemplateManagement.TextTemplates` | Definitions |
| `/text-template-management/text-templates/contents/:name` | `TextTemplateManagement.TemplateContents` | Content editor |
| `/text-template-management/text-templates/contents/inline/:name` | `TextTemplateManagement.InlineTemplateContent` | Inline-localized editor |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `TextTemplateManagement.TextTemplates` | Template list |
| `TextTemplateManagement.TextTemplates.EditContents` | Content editing |
| `TextTemplateManagement.TextTemplates.EditNonSandboxedContents` | Edit supported non-sandboxed content |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `TextManagement.Enable` | Absent allowed; case-insensitive false disables |
| API address | `apis.TextTemplateManagement.url` | Template API host |

Standard and inline-localized templates have separate editor routes. Choose a culture before loading a standard template. Inline-localized templates share one editor without a culture selector. URL-encode the template name when building custom links.

<DocsImage src="/images/modules/template-content.png" alt="Editing an existing text template" :width="1440" :height="1000" />

## Common customizations {#customizations}

Pass `TextTemplateManagementConfigOptions` to `createTextTemplateManagementRoutes(options)` to customize columns, row actions and toolbars for `TextTemplateManagement.TextTemplates`. Each record is a `TemplateDefinitionDto`.

See the examples for [columns](/customization/table-columns), [row actions](/customization/entity-actions) and [toolbars](/customization/toolbar-actions). Change editor structure with [component replacement](/customization/replacement).
