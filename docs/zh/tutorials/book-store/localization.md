---
next:
  text: 框架概览
  link: /zh/framework/
---

# 6. 应用本地化

在[图书页](./permissions)上添加两条英文文案，一条介绍列表，一条显示图书总数。接下来会用当前语言格式化日期和价格。完成英文界面后，可以再用简体中文验证语言切换。

## 添加英文文案

示例已经在 `BookStore` 资源中定义了图书字段、操作和类型的英文名称。打开 `aspnet-core/src` 下的 `Acme.BookStore.Domain.Shared` 项目，找到 `Localization/BookStore/en.json`。

将下面两项加入现有的 `Texts` 对象。只复制大括号内的属性，保留已有的语言标识和其他文案。

<<< ../../../examples/book-store/localization/en.json

重启 API 宿主，让嵌入的资源生效。只修改文案时无需重新生成代理。

## 完成图书页面

用下面的代码更新[上一章](./permissions)创建的 `vue/src/components/BookWorkspace.vue`。`BooksPage.vue` 和 `BookEditor.vue` 保持不变。

::: details 展开 BookWorkspace.vue 完整代码
<<< ../../../examples/book-store/components/BookWorkspaceFinal.vue
:::

在模板中找到两处新增的 `t` 调用。

- 表格上方的 `t('BookStore::BookListIntroduction')` 显示列表说明。
- 分页器旁的 `t('BookStore::BookCount', list.totalCount.value)` 用 API 返回的总数替换 `{0}`。即使当前页只有一行，页脚也会显示全部图书的数量。

编辑器中的 **Save** 和 **Cancel**仍然使用共享的 `AbpUi` 资源。客户端如何查找文案，详见[本地化](/zh/concepts/localization)。

## 按语言显示数据

表头和 `#cell-type` 插槽通过 `t` 翻译文字。日期和价格插槽从 `useLocalization()` 获取当前语言 `currentLang`，按语言设置显示格式。

- `#cell-price` 使用 `Intl.NumberFormat` 格式化价格。金额始终以美元（USD）显示。
- `#cell-publishDate` 取出出版日期中的 `YYYY-MM-DD` 部分，按 UTC 格式化，让不同时区的读者看到同一天。事件时间戳的处理方式见[日期与时区](/zh/utilities/dates)。

排序时，发给后端的字段名仍然是 `name`、`publishDate` 和 `price`。

## 验证英文界面

1. 用管理员账号打开 `/books`，在语言菜单中选择 **English**。表格上方应显示 **Manage the books in your catalogue.**
2. 将每页条数设为 1。假设 API 返回的 `totalCount` 是 2，页脚应显示 **2 books in the catalogue**，即使当前页只显示一本书。
3. 检查 **Publish date** 和 **Price** 两列。例如，下图中《1984》的出版日期为 **Jun 8, 1949**，价格为 **$19.84**。

<DocsImage src="/images/tutorials/book-store/localization-en.png" alt="英文 Books 页面显示列表说明、出版日期、美元价格和书目总数" :width="1440" :height="1000" />

::: details 可选练习 · 添加简体中文翻译

在同一目录打开 `zh-Hans.json`，将下面的属性合并到现有的 `texts` 对象。除了刚添加的两条文案，这里还提供了图书字段、权限和类型的译文。

<<< ../../../examples/book-store/localization/zh-Hans.json

重启 API 宿主，刷新页面后选择 **Chinese (Simplified)**。确认标题和图书类型已切换成中文，日期和价格的显示格式发生变化，金额和出版日期保持不变。完成后切回 **English**。

<DocsImage src="/images/tutorials/book-store/localization.png" alt="切换到简体中文后，同一本书的出版日期显示为 1949 年 6 月 8 日" :width="1440" :height="1000" />

:::

## 构建应用

最后，在 `Acme.BookStore/vue` 目录中运行类型检查和构建命令。

```bash
pnpm typecheck
pnpm build
```

两条命令都成功后，你就完成了 [BookStore 教程](../)。开发下一个业务页面时，可以先找到对应的应用服务，生成代理，再按[业务页面指南](/zh/guide/crud-page)生成初始页面。如果想深入了解各部分如何协作，可以继续阅读[框架专题](/zh/framework/)。
