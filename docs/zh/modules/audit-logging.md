# 审计日志 Pro

## 用途与界面 {#screens}

审计日志提供请求审计列表、请求详情和实体变更历史，可按用户、时间、HTTP 方法/状态、执行时长筛选。详情展示请求操作及受影响实体，实体历史展示属性变更。

| 界面 | 入口 |
| --- | --- |
| 审计列表 | 管理 → 审计日志 |
| 请求详情 | 打开审计行 |
| 实体历史 | 本模块或其他模块的历史操作 |

<DocsImage src="/images/modules/audit-details.png" alt="审计请求详情" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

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

在已有应用外壳挂载一个 `EntityHistoryHost`，生成的应用会自动包含其延迟 host。

```vue
<template>
  <RouterView />
  <EntityHistoryHost />
</template>

<script setup lang="ts">
import { EntityHistoryHost } from '@lsw-abpvue/audit-logging';
</script>
```

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
| --- | --- | --- |
| `/audit-logs` | `AuditLogging.AuditLogsComponent` | 审计列表 |
| 实体变更区域 | `AuditLogging.EntityChangesComponent` | 变更记录及详情 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `AuditLogging.AuditLogs` | 打开审计列表 |
| `AuditLogging.AuditLogs.Export` | 导出筛选记录 |
| `AuditLogging.AuditLogs.SettingManagement` | 审计设置分类 |
| `AuditLogging.ViewChangeHistory:<entity type>` | 调用模块中的实体历史 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `AuditLogging.Enable` | 模块可用性，缺值允许，显式 false 关闭 |
| 功能 | `AuditLogging.SettingManagement` | 设置分类可用性，缺值规则相同 |
| API 地址 | `apis.AbpAuditLogging.url` | 审计 API 宿主 |

## 常见定制 {#customizations}

`createAuditLoggingRoutes(options)` 接受 `AuditLogDto` 的列表列、行操作、工具栏，以及 `EntityChangeDto` 的行操作。

| API | 用途 |
| --- | --- |
| `AUDIT_LOGS_PAGE` | 审计页面作用域命令 |
| `SHOW_ENTITY_HISTORY` / `EntityHistoryService` (`/config`) | 从业务或模块操作打开历史 |
| `SHOW_ENTITY_DETAILS` (`/config`) | 实体详情接入 |
| `ErrorRateWidget` / `AverageExecutionDurationWidget` | 仪表盘组件 |

实体类型与 ID 使用调用后端实体的实际值，Identity Pro、SaaS、OpenIddict Pro 已提供各自的实体历史操作。

贡献者写法见[列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)；编辑器结构使用[组件替换](/zh/customization/replacement)。
