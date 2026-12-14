# 本地化

在 Vue 组件中使用 `BookStore::Catalogue` 这样的资源键，就能按用户当前的语言显示对应的标题。Core 从 ABP 后端加载翻译，切换语言时，绑定了翻译的界面会自动更新。

## 资源、Key 与继承

| 写法 | 解析方式 |
| --- | --- |
| `BookStore::Catalogue` | 从 `BookStore` 资源中查找 `Catalogue` |
| `::Catalogue` | 使用应用配置中 `localization.defaultResourceName` 指定的默认资源 |
| `Catalogue` | 原样显示不含 `::` 的文字 |
| `_::Catalogue` | 将 `::` 后的内容作为普通文本显示 |

资源名以运行时配置为准。后端可以返回旧版 `values` 表，也可以返回带有 `texts` 和 `baseResources` 的资源对象。资源自己的翻译优先于继承的翻译，新版定义优先于同名旧值。最后，前端应用提供的翻译会逐项覆盖后端的同名翻译。

## 添加应用文案

以图书目录为例，在 `BookStore` 的英文资源中定义 `Catalogue` 和 `ResultCount`。多个客户端共用的文案通常放在后端，详见 [BookStore 教程](/zh/tutorials/book-store/localization)。只在 Vue 应用中使用的文案，也可以通过 `withLocalizations` 注册。

<<< ../../examples/localization-texts.ts

将导出的 `catalogueTexts` 传给 `provideAbpCore(withOptions({ environment }), catalogueTexts)`。选择 **English** 时，`BookStore::Catalogue` 显示为 **Catalogue**。将数字 `3` 传给 `BookStore::ResultCount` 时，`{0}` 会被替换，结果为 **3 books**。

运行时可以用 `LocalizationService.addLocalization(entries)` 按相同结构补充翻译。同一语言、同一资源中的同名键以后注册的值为准。只需覆盖要修改的键。

## 在组件中读取翻译

```ts
import { computed } from 'vue';
import { useLocalization } from '@lsw-abpvue/core';

const localization = useLocalization();
const title = localization.tr('BookStore::Catalogue');
const options = computed(() => [
  { value: 0, label: localization.t('BookStore::Enum:BookType.0') },
]);
const switchToEnglish = () => localization.setLanguage('en');
```

- 在模板中用 `$t('BookStore::ResultCount', count)` 显示数量。使用 `{0}`、`{1}` 传入参数，方便不同语言调整语序。
- `t` 返回调用时的字符串。用 `computed` 包装选项列表，切换语言后标签会重新计算。
- `tr` 返回 `ComputedRef`。将 `title` 绑定到模板，标题就会跟随语言变化。

翻译结果按普通 Vue 文本转义。需要富文本时，用组件组织内容。部分组件接受带 `defaultValue` 的 `LocalizationParam`，其他组件接受资源键或已翻译的文本，具体见各组件的 API。

## 切换语言

需要切回英文时，调用示例中的 `switchToEnglish()`。可用语言来自后端的 `localization.languages`，仅添加翻译不会启用新语言。请使用后端返回的准确标识，例如 `en`。

::: details 可选练习 · 在英文和简体中文之间切换

在已连接后端的应用中运行下面的组件。先确认后端已启用 `en` 和 `zh-Hans`，并按应用要求登录。`zh`、`zh-CN` 和 `zh-Hans` 是不同的标识。

<<< ../../examples/LocalizationExample.vue

从 **English** 开始，点击 **Switch to zh-Hans**，确认标题和数量一起变化。再点击 **Switch to en** 返回英文。

:::

`setLanguage` 保存本次会话的语言选择，加载后端资源和可选的前端语言文件，等待第三方库完成语言注册，再通知监听者。应用布局可以保持挂载。

## 模块文案与可选后端资源

内置模块使用各自的后端本地化资源。部分模块还需要在应用的默认资源中添加文案。CLI 只合并所选模块需要的文案，保留已有翻译。只生成前端或跳过后端配置时，请按[模块本地化](/zh/modules/manual-integration#module-localization)的步骤手动合并。

## 可选语言文件与第三方集成

启用 `withOptions({ environment, uiLocalization: { enabled: true } })` 后，切换到英文时，应用会尝试加载 `/assets/localization/en.json`。文件按资源名组织文案。

```json
{
  "BookStore": {
    "Catalogue": "Catalogue",
    "ResultCount": "{0} books"
  }
}
```

通过 `uiLocalization.basePath` 可以更改默认目录。请确保服务器在该路径返回 JSON。文件缺失或不可读时，后端资源和已注册的前端翻译仍然可用。

- `withRegisterLocale` 用于异步注册第三方库的语言。原生 `Intl` 格式化无需注册。
- `onLanguageChange` 返回取消订阅的函数，在组件卸载或服务销毁时调用。
- `findKey(resourceNames, keys, fallback?)` 查找可用的资源键，适合根据元数据生成标签。

选择后端当前使用的语言时，应用会跳过重复加载。启动时需要的前端文案可以通过 `withLocalizations` 提供。若要在启动时初始化第三方库，请在配置就绪后等待 `LocalizationService.registerLocale(culture)`。它只执行注册回调，不会请求文案或更改语言。

## 排查文案与格式问题

`currentLang` 优先使用会话选择，其次使用后端当前语言，两者都没有时返回空字符串。自定义语言菜单时，请等待 `setLanguage` 完成，显示加载状态和错误信息。

如果界面显示 `ResultCount` 这样的键名，先核对当前语言、资源名、键名和返回的 JSON，再查看继承和覆盖顺序。缺失翻译时，支持 `defaultValue` 的接口优先使用提供的默认值，否则返回键名。开发环境会对未知资源和无法解析的默认资源发出警告，单个键缺失时可能没有警告。

Basic Theme 会根据语言调整文字方向。自定义布局也要在切换语言后更新文字方向，并检查标题、选项、对话框和从右到左的导航。另见[日期与时区](/zh/utilities/dates)和[语言管理](/zh/modules/language-management)。
