# 开发 BookStore 应用

本系列将带你开发 `Acme.BookStore` 的 Vue 前端，用它管理图书。技术方案固定为 ABP 开源分层应用模板、MongoDB、Vue 3 和 Basic Theme。阅读前只需掌握 Vue Composition API 和 TypeScript 的基础知识。

ABP 的 [BookStore 示例](https://abp.io/docs/latest/tutorials/book-store)提供图书实体、应用服务、权限和种子数据。前端由你逐步实现：先替换已有示例页，再一章章添加功能。

<DocsImage src="/images/tutorials/book-store/localization.png" alt="完成后的 BookStore 页面" :width="1440" :height="1000" />

## 你将完成什么

| 章节                                              | 完成结果                               |
| ------------------------------------------------- | -------------------------------------- |
| [1. 创建并运行项目](./book-store/setup)           | 登录并打开自己编写的空图书页           |
| [2. 理解并生成 API 客户端](./book-store/api)      | 从后端生成有类型的服务与 DTO           |
| [3. 实现图书列表](./book-store/book-list)         | 展示真实图书，支持分页和服务端排序     |
| [4. 新建与编辑图书](./book-store/book-editor)     | 通过可复用模态表单将数据保存到 MongoDB |
| [5. 删除图书与应用权限](./book-store/permissions) | 删除确认，以及随角色权限变化的操作入口 |
| [6. 本地化并完成应用](./book-store/localization)  | 带语言相关格式的完整中英文页面         |

请在同一个项目中按顺序完成。每章都会说明需要创建或替换的文件，并提供该阶段可运行的完整代码。

## 如何配合框架文档阅读

教程只解释当前功能需要的框架行为。想了解完整机制和所有选项时，再阅读相应专题：[API 代理](/zh/guide/backend)、[列表](/zh/utilities/lists)、[表单](/zh/utilities/forms)、[权限](/zh/concepts/permissions)与[本地化](/zh/concepts/localization)。

[下一章：创建并运行项目 →](./book-store/setup)
