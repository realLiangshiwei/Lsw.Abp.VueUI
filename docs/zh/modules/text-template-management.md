# 文本模板管理 Pro

## 用途与界面 {#screens}

文本模板管理列出后端模板定义并打开内容编辑器。定义展示渲染引擎、布局及本地化模式。普通模板与内联本地化模板使用不同编辑路由，均支持保存覆盖值及恢复默认内容。

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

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

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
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
| 功能 | `TextManagement.Enable` | 缺值允许，不区分大小写的 false 关闭 |
| API 地址 | `apis.TextTemplateManagement.url` | 模板 API 宿主 |

普通模板加载内容前先选择文化；内联本地化模板直接编辑共用内容，没有文化选择器。模板名称作为路由参数传递，自定义链接应编码该名称。

<DocsImage src="/images/modules/template-content.png" alt="编辑已有文本模板的内容" :width="1440" :height="1000" />

## 常见定制 {#customizations}

`TextTemplateManagementConfigOptions` 为 `TextTemplateManagement.TextTemplates` 与 `TemplateDefinitionDto` 提供列、行操作和工具栏，通过 `createTextTemplateManagementRoutes(options)` 传入。改变编辑器结构时使用对应 key 替换。

贡献者写法见[列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)；编辑器结构使用[组件替换](/zh/customization/replacement)。
