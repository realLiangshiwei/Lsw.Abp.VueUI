# Text Template Management Pro

## Purpose and screens {#screens}

Text Template Management lists backend template definitions and opens their content editors. Definitions show the rendering engine, layout and localization mode. Ordinary and inline-localized templates use different editor routes; each supports saving an override and restoring default content.

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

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

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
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

Choose a culture before loading an ordinary template. Inline-localized templates edit shared content without a culture selector. Template names are route parameters, so custom links must encode the name.

<DocsImage src="/images/modules/template-content.png" alt="Editing an existing text template" :width="1440" :height="1000" />

## Common customizations {#customizations}

`TextTemplateManagementConfigOptions` supports columns, row actions and toolbars for `TextTemplateManagement.TextTemplates` with `TemplateDefinitionDto`. Pass it to `createTextTemplateManagementRoutes(options)`. Replace an editor through its key when changing its structure.

Contributor syntax: [columns](/customization/table-columns), [row actions](/customization/entity-actions) and [toolbars](/customization/toolbar-actions). Change editor structure with [component replacement](/customization/replacement).
