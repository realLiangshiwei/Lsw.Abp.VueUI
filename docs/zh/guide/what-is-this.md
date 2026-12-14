# 项目介绍

Lsw.Abp.VueUI 为 ABP Framework 提供 Vue 3 前端，包含身份认证、应用模块、基于 Bootstrap 的主题和命令行工具（CLI）。

这是一个由社区维护的项目，功能和扩展机制对标 ABP 官方 Angular UI。你可以沿用 ABP 后端的约定，用 TypeScript、Vue 组合式 API 和 Vue Router 开发前端。接入已有的 ABP 后端时，无需安装 Vue 专用的服务端框架。

## 主要特性

- [框架服务](/zh/framework/)提供当前用户、权限、本地化和多租户支持。你可以根据后端 API [生成 TypeScript 代理](./backend)。
- [应用模块](/zh/modules/)提供用户、角色和租户等管理页面。通过[页面扩展](/zh/concepts/extensions)，你可以为表格添加列和行操作，也可以为表单增加字段。
- [Basic Theme](/zh/customization/basic-theme) 提供页面布局、响应式导航和明暗模式。开发业务页面时，可以直接使用[表格、表单和对话框等组件](/zh/components/)。
- [CLI](/zh/cli/) 可以创建解决方案，为已有后端添加 Vue 前端，也可以生成[业务页面](./crud-page)和可复用模块。

## 快速开始 {#start}

查看[环境要求](./prerequisites)，然后根据项目情况选择入门指南。

- [创建解决方案](./new-solution)
- [接入已有解决方案](./existing-solution)，或[根据 API 地址单独生成前端](./existing-solution#remote-backend)
- [从 Angular 迁移](./angular-migration)

想完整开发一个功能，可以跟着 [BookStore 教程](/zh/tutorials/)逐步实现图书列表、编辑表单、权限控制和本地化。
