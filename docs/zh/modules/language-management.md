# 语言管理 Pro

## 用途与界面 {#screens}

语言管理维护后端可用语言及本地化文本覆盖。语言页包含文化/UI 文化、显示名、启用状态、默认语言操作；文本页显示所选语言/资源的来源值和目标值。

编辑文本前先选择目标文化与资源；保存覆盖后，应用本地化服务刷新文本即可读取新值。

<DocsImage src="/images/modules/language-texts.png" alt="来源文本与目标语言文本" :width="1440" :height="1000" />

## 接入 {#integration}

CLI 创建项目时会接入选中的模块。手工新增时，先准备[共用宿主](./manual-integration)，安装下面的包，再把模块注册合入宿主。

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

## 路由与 key {#routes-keys}

| 路由 / 区域 | 组件 key | 用途 |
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
| 功能 | `LanguageManagement.Enable` | 缺值允许，不区分大小写的 false 关闭 |
| API 地址 | `apis.LanguageManagement.url` | 语言 API 宿主 |

`zh-Hans` 等文化标识与后端语言列表保持一致，显示名称可单独翻译。

## 常见定制 {#customizations}

`LanguageManagementConfigOptions` 为 `LanguageDto`、`LanguageTextDto` 暴露五类贡献映射。将选项传给 `createLanguageManagementRoutes(options)`；语言表单贡献用于语言字段，文本编辑贡献用于覆盖值。

[本地化指南](/zh/concepts/localization)说明资源继承与运行时刷新。显示列或标签使用贡献者，保存覆盖值使用本模块服务。

把选项传给模块路由工厂。[列](/zh/customization/table-columns)、[行操作](/zh/customization/entity-actions)、[工具栏](/zh/customization/toolbar-actions)和[表单字段](/zh/customization/form-fields)说明贡献者写法；整页调整使用[组件替换](/zh/customization/replacement)。
