# 6. 本地化并完成应用

CRUD 流程已经完整可用。本章添加自己的中英文文案，并按当前语言格式化价格与出版日期，完成页面。

## 在后端添加应用文案

生成后端已经提供 `BookStore` 资源，包括名称、操作与 `Enum:BookType` 标签。前面页面从一开始就使用这些 key，因此现有控件已经能随语言切换。

打开 `aspnet-core/src/Acme.BookStore.Domain.Shared/Localization/BookStore/en.json`，在**已有 `Texts` 对象内部**加入下面两项，保留其他内容：

<<< ../../../examples/book-store/localization/en.json

生成模板的 `zh-Hans.json` 尚未包含图书示例文案。在它现有的 `texts` 对象中合并以下内容，既补齐图书标签，也加入本章的新文案：

<<< ../../../examples/book-store/localization/zh-Hans.json

这里展示的是要合并的文案片段，不是替换整个本地化文件。保留各文件原有的 `culture` 与 `texts`/`Texts` 结构。修改嵌入式资源后重启 API 宿主，文案变化不需要重新生成 TypeScript 代理。

## 完成工作区

创建 `vue/src/components/BookWorkspaceFinal.vue`：

<<< ../../../examples/book-store/components/BookWorkspaceFinal.vue

然后将 `vue/src/pages/BooksPage.vue` 替换为：

<<< ../../../examples/book-store/pages/BooksPageFinal.vue

保留 `BookEditor.vue` 与生成代理。`BookWorkspaceFinal.vue` 已替代之前的工作区，确认没有其他地方引用后，可以删除 `src/components/BookWorkspace.vue`。

新增简介调用 `t('BookStore::BookListIntroduction')`。页脚将后端总数传给 `t('BookStore::BookCount', list.totalCount.value)`，用数字替换 `{0}`。资源前缀用于选择应用文案，共用的保存、取消等命令继续使用 `AbpUi`。

## 只格式化显示，不改变数据

单元格插槽在 Vue 渲染时翻译图书类型、格式化价格与日期，切换语言后已有行会随之更新。价格 formatter 使用 `Intl.NumberFormat`，根据 `currentLang` 计算。`USD` 是教程采用的显示货币，格式化不会将已保存的金额换算为另一种货币。

本应用将出版日期视为日历日期。编辑器提交 `YYYY-MM-DD`，表格读取日期部分，并仅用 UTC 格式化来保留所选的那一天，不会将午夜当作事件时间换算到访问者时区。事件时间与日历日期的区别见[日期处理](/zh/utilities/dates)。

列定义使用 computed，语言切换后表头会随之更新。排序仍然采用原始 `name`、`publishDate` 与 `price` 属性，不会按格式化字符串排序。[本地化专题](/zh/concepts/localization)说明了资源继承、语言加载和客户端补充文案的完整支持。

## 查看最终应用

重启后端、刷新 Vue，从语言菜单选择 **Chinese (Simplified)**（简体中文）。页面标题、字段标签、图书类型、简介与总数应显示为中文；切换回 English，它们会直接更新，不需要重载整个应用页面。用任一语言打开编辑器并保存图书。

<DocsImage src="/images/tutorials/book-store/localization.png" alt="完成后的中文 BookStore 应用" :width="1440" :height="1000" />

在 `Acme.BookStore/vue` 运行：

```bash
pnpm typecheck
pnpm build
```

现在，你已经完成一个调用真实 ABP 后端的 Vue 业务页面：生成的 DTO 与服务、服务端分页、可复用编辑器、按权限显示的操作，以及后端本地化都已贯通。教程源码与上述阶段一一对应，最终页面由 `BookWorkspaceFinal.vue`、`BookEditor.vue` 和生成的 `src/proxy` 组成。

开发下一个业务页面时，可以从应用服务与代理开始，再沿用同样的页面、列表、编辑器结构。需要更快的起点时，阅读[业务页面指南](/zh/guide/crud-page)了解页面生成器；想深入理解本系列之外的机制，可继续阅读[框架专题](/zh/framework/)。

[← 删除与权限](./permissions) · [教程概览](../)
