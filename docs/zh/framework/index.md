# 框架

框架专题介绍应用与模块页面共用的服务和 UI 能力。完整实践从 [BookStore 教程](/zh/tutorials/)开始，解决具体问题时可以直接选择下方专题。

## 基础功能

先了解[项目结构](/zh/development/structure)、[应用启动](/zh/development/startup)与[配置](/zh/guide/configuration)。[依赖注入](/zh/concepts/dependency-injection)解释服务注册和作用域，[服务与组合式函数](/zh/development/common-tasks)介绍应用如何使用它们。

[认证](/zh/guide/authentication)、[权限](/zh/concepts/permissions)与[本地化](/zh/concepts/localization)介绍 ABP 共用能力。

## 客户端服务

| 任务 | 专题 |
| --- | --- |
| 读取会话与后端配置 | [应用状态](/zh/concepts/state)、[当前用户](/zh/core/current-user)、[多租户](/zh/core/multi-tenancy) |
| 调用 API | [HTTP](/zh/core/http)、[类型化代理](/zh/guide/backend)、[错误处理](/zh/core/http-errors)、[请求生命周期](/zh/utilities/requests) |
| 读取设置与功能 | [设置与功能](/zh/core/settings-features)、[全局功能](/zh/core/global-features) |
| 协调应用行为 | [事件](/zh/core/event-bus)、[日期](/zh/utilities/dates)、[平台服务](/zh/utilities/platform) |

## 界面开发

[路由与菜单](/zh/concepts/routes-and-menu)、[浏览器标题](/zh/core/title-strategy)将页面接入导航。使用[列表](/zh/utilities/lists)、[表单](/zh/utilities/forms)、[模态表单](/zh/utilities/modals)编写页面，再通过[通知](/zh/utilities/notifications)或[页面提示](/zh/utilities/page-alerts)反馈结果。

[页面生成器](/zh/guide/crud-page)可以根据后端元数据提供起始页面。[组件文档](/zh/components/)包含交互示例与 API 表。

## 模块与定制

[应用模块](/zh/modules/)介绍现成界面及接入方式。[定制](/zh/concepts/extensions)说明如何修改列、操作与字段，[主题](/zh/concepts/themes)说明外观和布局。

发布自己的 UI 包时，阅读[模块开发](/zh/development/module-development)与[包依赖](/zh/concepts/packages)。
