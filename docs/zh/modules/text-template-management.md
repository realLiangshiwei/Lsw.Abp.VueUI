# 文本模板管理 Pro

## 用途与界面 {#screens}

管理员可以查看后端定义的文本模板，修改内容或恢复默认值。模板列表显示每个模板的渲染引擎、布局和本地化方式。

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/text-template-management/text-templates` | `TextTemplateManagement.TextTemplates` | 定义 |
| `/text-template-management/text-templates/contents/:name` | `TextTemplateManagement.TemplateContents` | 内容编辑器 |
| `/text-template-management/text-templates/contents/inline/:name` | `TextTemplateManagement.InlineTemplateContent` | 内联本地化编辑器 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `TextTemplateManagement.TextTemplates` | 模板列表 |
| `TextTemplateManagement.TextTemplates.EditContents` | 内容编辑 |
| `TextTemplateManagement.TextTemplates.EditNonSandboxedContents` | 编辑受支持的非沙箱内容 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `TextManagement.Enable` | 未配置时默认启用，设为 `false` 时关闭（不区分大小写） |
| API 地址 | `apis.TextTemplateManagement.url` | 模板 API 宿主 |

普通模板和内联本地化模板使用不同的编辑路由。编辑普通模板时，先选择语言再加载内容。内联本地化模板直接编辑共用内容，无需选择语言。自定义链接时，请对路由参数中的模板名称进行 URL 编码。

<DocsImage src="/images/modules/template-content.png" alt="编辑已有文本模板的内容" :width="1440" :height="1000" />

## 常见定制 {#customizations}

将 `TextTemplateManagementConfigOptions` 传给 `createTextTemplateManagementRoutes(options)`，即可为 `TextTemplateManagement.TextTemplates` 定制列、行操作和工具栏。记录类型为 `TemplateDefinitionDto`。

定制示例见[表格列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)。要更改编辑器结构，请按相应的组件键进行[组件替换](/zh/customization/replacement)。
