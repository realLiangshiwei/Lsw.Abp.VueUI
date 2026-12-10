# 本地化

本地化把稳定资源 key 与特定文化的文字相连。Core 读取后端资源定义和生效文化，Vue 组件响应式渲染翻译。文字翻译、选择已启用语言、日期/数字格式和文字方向相关，但各有职责。

## 资源、Key 与继承

资源把 key 分组，例如 BookStore，文化则选择该资源的文案集合。Resource::Key 明确指定资源，::Key 使用应用配置的 localization.defaultResourceName。没有 :: 的字符串按文本透传，_::Text 明确将后缀当作普通文本。

后端可以返回旧 values 表，也可以返回带 texts、baseResources 的资源对象。Core 展开继承，资源自身文案覆盖基础资源，新资源定义覆盖同名旧 values；随后应用提供的文案逐 key 覆盖远程文案。资源名必须匹配运行时契约，不等于 npm 包名。

## 翻译响应式界面

```ts
import { computed } from 'vue';
import { useLocalization } from '@lsw-abpvue/core';

const localization = useLocalization();
const title = localization.tr('BookStore::Catalogue');
const options = computed(() => [
  { value: 0, label: localization.t('BookStore::Enum:BookType.0') },
]);
const changeLanguage = () => localization.setLanguage('zh-Hans');
```

Core 设置完成后，模板可使用 $t(key, ...params)。t 返回调用时字符串，tr 返回 ComputedRef；computed 选项数组会在文化或文案变化时重新生成标签。翻译一次后存到模块级常量会冻结该值。

使用 {0}、{1} 等位置参数，不拼接翻译句子的碎片。输出作为普通 Vue 文本转义，富展示放在组件中，不把后端 HTML 插入标签。有些契约接受带 defaultValue 的 LocalizationParam，有些只接受字符串 key 或已翻译文字，应按组件/操作契约传值。

## 运行完整本地化页面

<<< ../../examples/LocalizationExample.vue

这个应用示例需要运行中的后端，并启用 en、zh-Hans。使用 localization.languages 中的准确文化名，zh、zh-CN、zh-Hans 不是可以随意替换的配置别名。按后端要求在已认证应用中运行，不是离线控件预览。

选择语言会保存会话选择，通过后端端点加载本地化，加载可选应用文化文件，等待注册的文化集成，再通知监听者。更新文字无需销毁和重建应用布局。

## 添加应用文案

<<< ../../examples/localization-texts.ts

将导出的 catalogueTexts 特性传给 provideAbpCore(withOptions({ environment }), catalogueTexts)。多个客户端共享的业务术语通常放在后端资源，应用专属标签可随前端发布。LocalizationService.addLocalization(entries) 用相同资源/文化结构增加运行时文案，同资源同 key 后加入的应用项覆盖先加入的项。

只修改一个标签时不要复制整个后端字典，应对目标文化明确覆盖。增加前端翻译不会创建后端资源，也不会把语言加入后端的语言管理列表。

## 模块文案与可选后端资源

内置模块主要使用对应官方后端资源，一些 Vue 专属界面文案使用应用默认资源中的额外命名空间 key。CLI 模板声明所选模块需要的补充，只合并对应模块文案，并保留后端已有翻译。

明确跳过后端配置或只生成前端时，CLI 把所选后端输入 JSON 写入 .abpvue/backend-localization，并附合并说明，它们不是公开前端词典。应合入后端生效的默认资源，构建、重启后检查本地化响应。OSS 应用不应安装全部 PRO 补充文案，缺资源也不代表应增加前端英文后备词典。

## 可选文化文件与第三方集成

withOptions({ environment, uiLocalization: { enabled: true, basePath: '/assets/localization' } }) 加载 {basePath}/{culture}.json，默认根路径为 /assets/localization。文件按资源名映射文案对象，缺失或不可读文件会被忽略，后端与已提供资源仍然可用。部署时应返回 JSON，而不是 SPA 回退 HTML。

withRegisterLocale 为第三方库提供异步文化注册，原生 Intl 格式化不需要注册。onLanguageChange 返回取消函数，应随组件/服务清理。findKey(resourceNames, keys, fallback?) 为元数据标签选择存在的 key 供稍后翻译，不会生成缺失文案。

后端配置已经报告目标文化时，语言切换流程会跳过。因此，重新选择当前语言不会强制重新加载可选文化文件或执行第三方注册。启动时必需的前端文本使用 `withLocalizations`；宿主需要初始库设置时，可在配置就绪后显式等待 `LocalizationService.registerLocale(culture)`。该方法只执行注册的集成，不请求文本，也不改变选中语言。

`currentLang` 优先使用会话选择，然后使用后端当前文化，最后为空字符串。`languages` 反映后端公布的语言列表，提供额外文化字典不会扩充它。`setLanguage` 改变选择并等待当前加载工作。语言选择器应保留等待与错误状态，让文化请求失败可见，并避免连续选择造成难以理解的重叠切换。

## 后备、方向与诊断

找不到文案时，在契约支持的地方使用显式 defaultValue，否则返回 key 后缀。默认资源无法解析或资源未知会产生开发警告，但不是每个缺失 key 都会警告。界面显示 key 是诊断信号，不是最终可接受文案。

Basic Theme 跟随文化方向，自定义布局应保留方向和语言更新。切换后检查选项、浏览器标题、对话框和 RTL 导航。修改标签之前先查准确文化/资源/key、继承、覆盖及实际 JSON。日期语义见[日期与时区](/zh/utilities/dates)，语言编辑界面属于 Language Management 模块。
