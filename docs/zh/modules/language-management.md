# 语言管理 Pro

## 用途与界面 {#screens}

管理员可以启用语言、指定默认语言，并按资源修改界面翻译。编辑时可以对照原文和目标语言的译文。

下图以 **English** 为源语言。选择目标语言和资源后，按英文原文填写译文。保存并刷新本地化资源后，应用就能读取新译文。

<DocsImage src="/images/modules/language-texts.png" alt="来源文本与目标语言文本" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 会自动注册所选模块。[手动接入](./manual-integration)时，安装以下依赖，再按示例注册模块。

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

## 路由与组件键 {#routes-keys}

| 路由 / 区域 | 组件键 | 用途 |
| --- | --- | --- |
| `/language-management/languages` | `LanguageManagement.LanguagesComponent` | 语言 |
| `/language-management/texts` | `LanguageManagement.LanguageTextsComponent` | 文本覆盖 |

## 权限与配置 {#permissions-configuration}

### 权限

| 策略 | 界面操作 |
| --- | --- |
| `LanguageManagement.Languages` | 语言列表 |
| `LanguageManagement.Languages.Create` / `LanguageManagement.Languages.Edit` / `LanguageManagement.Languages.Delete` | 语言增删改 |
| `LanguageManagement.Languages.ChangeDefault` | 更改默认语言 |
| `LanguageManagement.LanguageTexts` | 文本列表 |
| `LanguageManagement.LanguageTexts.Edit` | 编辑文本覆盖 |

### 设置、功能与 UI 选项

| 类别 | 名称 / 选项 | 作用 / 默认值 |
| --- | --- | --- |
| 功能 | `LanguageManagement.Enable` | 未配置时默认启用，设为 `false` 时关闭（不区分大小写） |
| API 地址 | `apis.LanguageManagement.url` | 语言 API 宿主 |

语言页可以设置区域性、UI 区域性和显示名称。`en` 和 `zh-Hans` 等区域性标识要与后端语言列表一致，显示名称可以单独翻译。

## 常见定制 {#customizations}

将 `LanguageManagementConfigOptions` 传给 `createLanguageManagementRoutes(options)`。五类扩展中，语言表单使用 `LanguageDto` 定制语言字段，译文编辑表单使用 `LanguageTextDto` 定制翻译内容。

[本地化指南](/zh/concepts/localization)说明资源继承与运行时刷新。显示列或标签使用贡献者，保存覆盖值使用本模块服务。

定制示例见[表格列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)。要替换整个页面，请使用[组件替换](/zh/customization/replacement)。
