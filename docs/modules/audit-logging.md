# Audit Logging Pro

## Purpose and screens {#screens}

Use Audit Logging to see what a request did and which entities it affected. Filter by user, time, HTTP method, status code or duration, then open the entity history to see which properties changed.

| Screen | Entry |
| --- | --- |
| Audit list | Administration → Audit logging |
| Request details | Open an audit row |
| Entity history | History action in this or another module |

<DocsImage src="/images/modules/audit-details.png" alt="Audit request details" :width="1440" :height="1000" />

## Integration {#integration}

The CLI registers the modules you select. For [manual setup](./manual-integration), install the dependencies and register the module as shown below.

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

For manual setup, mount one `EntityHistoryHost` in the application shell. CLI-generated applications already load this component on demand.

```vue
<template>
  <RouterView />
  <EntityHistoryHost />
</template>

<script setup lang="ts">
import { EntityHistoryHost } from '@lsw-abpvue/audit-logging';
</script>
```

## Routes and component keys {#routes-keys}

| Route or location | Component key | Use |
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
| `AUDIT_LOGS_PAGE` | Actions for the current audit page |
| `SHOW_ENTITY_HISTORY` / `EntityHistoryService` (`/config`) | Open history from a business/module action |
| `SHOW_ENTITY_DETAILS` (`/config`) | Entity detail integration |
| `ErrorRateWidget` / `AverageExecutionDurationWidget` | Dashboard widgets |

Use the same entity type and ID as the calling backend entity. Identity Pro, SaaS and OpenIddict Pro already supply their entity-specific history actions.

See the examples for [columns](/customization/table-columns), [row actions](/customization/entity-actions) and [toolbars](/customization/toolbar-actions). Change editor structure with [component replacement](/customization/replacement).
