# Audit Logging Pro

## Purpose and screens {#screens}

Audit Logging provides a request-audit list, request details and entity-change history. Filters include user, time, HTTP method/status and execution duration. Details show the request actions and affected entities; entity history shows changed properties.

| Screen | Entry |
| --- | --- |
| Audit list | Administration → Audit logging |
| Request details | Open an audit row |
| Entity history | History action in this or another module |

<DocsImage src="/images/modules/audit-details.png" alt="Audit request details" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers this module when it is selected during project creation. To add it manually, start with the [shared host](./manual-integration), install the following packages, and merge the registration below into that host.

```bash
pnpm add @lsw-abpvue/audit-logging \
  @lsw-abpvue/setting-management
```

```ts
import '@lsw-abpvue/audit-logging/style.css';
import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';
import { provideAuditLoggingConfig } from '@lsw-abpvue/audit-logging/config';

const providers = [provideSettingManagementConfig(), provideAuditLoggingConfig()];
const routes = [
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
  lazyRoutes('/audit-logs', () =>
    import('@lsw-abpvue/audit-logging').then(module => module.createAuditLoggingRoutes()),
  ),
];
```

Mount one `EntityHistoryHost` inside the existing application shell. Generated applications include its lazy host automatically.

```vue
<template>
  <RouterView />
  <EntityHistoryHost />
</template>

<script setup lang="ts">
import { EntityHistoryHost } from '@lsw-abpvue/audit-logging';
</script>
```

## Routes and keys {#routes-keys}

| Route / surface | Component key | Use |
| --- | --- | --- |
| `/audit-logs` | `AuditLogging.AuditLogsComponent` | Audit list |
| Entity-change area | `AuditLogging.EntityChangesComponent` | Change entries and details |

## Permissions and configuration {#permissions-configuration}

### Permissions

| Policy | UI operation |
| --- | --- |
| `AuditLogging.AuditLogs` | Open audit list |
| `AuditLogging.AuditLogs.Export` | Export filtered records |
| `AuditLogging.AuditLogs.SettingManagement` | Audit settings category |
| `AuditLogging.ViewChangeHistory:<entity type>` | Entity history in calling modules |

### Settings, features and UI options

| Kind | Name / option | Effect / default |
| --- | --- | --- |
| Feature | `AuditLogging.Enable` | Module availability; absent is allowed, explicit false disables |
| Feature | `AuditLogging.SettingManagement` | Settings-category availability; same absent-value rule |
| API address | `apis.AbpAuditLogging.url` | Audit API host |

## Common customizations {#customizations}

`createAuditLoggingRoutes(options)` accepts list columns, row actions and toolbars with `AuditLogDto`, plus row actions for `EntityChangeDto`.

| API | Use |
| --- | --- |
| `AUDIT_LOGS_PAGE` | Scoped audit-page commands |
| `SHOW_ENTITY_HISTORY` / `EntityHistoryService` (`/config`) | Open history from a business/module action |
| `SHOW_ENTITY_DETAILS` (`/config`) | Entity detail integration |
| `ErrorRateWidget` / `AverageExecutionDurationWidget` | Dashboard widgets |

Use the same entity type and ID as the calling backend entity. Identity Pro, SaaS and OpenIddict Pro already supply their entity-specific history actions.

Contributor syntax: [columns](/customization/table-columns), [row actions](/customization/entity-actions) and [toolbars](/customization/toolbar-actions). Change editor structure with [component replacement](/customization/replacement).
