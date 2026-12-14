---
prev:
  text: 快速开始
  link: /zh/guide/what-is-this#start
---

# 开发 BookStore 应用

这个教程带你用 Vue 开发一个图书管理页面。管理员可以新建图书、修改价格、删除记录。读者打开同一页时，只能浏览图书。教程使用英文界面，最后一章还会演示如何添加另一种语言。

<DocsImage src="/images/tutorials/book-store/localization-en.png" alt="完成后的英文 Books 页面，包含行操作、价格和图书总数" :width="1440" :height="1000" />

## 开始前的准备

你需要了解 TypeScript 和 Vue 3 组合式 API 的基本用法。第一章用到的工具和安装方法见[环境要求](/zh/guide/prerequisites)。

CLI 使用 ABP 开源分层应用模板创建 `Acme.BookStore`，数据库选用 MongoDB，Vue 前端使用 Basic Theme。[ABP BookStore 示例](https://abp.io/docs/latest/tutorials/book-store)提供应用服务、权限定义和初始数据。我们会先用生成的页面验证环境，再从空白页开始实现图书管理功能。

## 你将完成什么

请在同一个解决方案中依次完成六章。文中的 `aspnet-core/` 和 `vue/` 都从 `Acme.BookStore/` 目录算起。

1. [创建并运行项目](./book-store/setup)。登录并查看示例数据，准备一个空白图书页。
2. [生成 API 代理](./book-store/api)。从 Vue 调用后端服务，显示第一本书的书名。
3. [显示图书列表](./book-store/book-list)。加入表格，观察翻页和排序如何改变请求参数。
4. [新建与编辑图书](./book-store/book-editor)。用同一张表单完成两种操作，刷新页面确认价格已保存。
5. [删除图书与权限控制](./book-store/permissions)。为删除操作添加确认框，用管理员和读者账号对比可用操作。
6. [应用本地化](./book-store/localization)。添加英文文案，按语言格式化日期和价格，构建完整应用。

## 如何使用示例代码

需要复制整个文件时，展开对应的完整代码即可。正文中的短片段用来解释文件里的关键代码。

想深入了解某个功能，可以随时查阅 [API 代理](/zh/guide/backend)、[列表与分页](/zh/utilities/lists)、[表单](/zh/utilities/forms)、[权限](/zh/concepts/permissions)和[本地化](/zh/concepts/localization)。
