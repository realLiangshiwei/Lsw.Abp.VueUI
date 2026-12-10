# Lsw.Abp.VueUI

[English](README.md) | [简体中文](README.zh-CN.md)

[![npm](https://img.shields.io/npm/v/%40lsw-abpvue%2Fcli?style=flat-square)](https://www.npmjs.com/package/@lsw-abpvue/cli) [![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square)](LICENSE)

**Lsw.Abp.VueUI** 为基于 [ABP Framework](https://abp.io/) 的应用提供 Vue 3 前端，包含认证、业务模块、Bootstrap 主题和 CLI。

[文档](https://abpvue.liangshiwei.com/zh/) · [开始使用](https://abpvue.liangshiwei.com/zh/guide/new-solution) · [BookStore 教程](https://abpvue.liangshiwei.com/zh/tutorials/) · [CLI 手册](https://abpvue.liangshiwei.com/zh/cli/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/public/images/modules/identity-users-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="docs/public/images/modules/identity-users.png">
  <img alt="Lsw.Abp.VueUI 身份管理界面" src="docs/public/images/modules/identity-users.png" width="720">
</picture>

## 特性

- **ABP 原生体验**：集成认证、权限、多租户、本地化、设置与功能管理，沿用后端 DTO、权限表达式和本地化 key。
- **Vue 原生开发**：使用 Vue 3、TypeScript、Composition API、Vue Router 与作用域插槽；类型化 API 代理返回 Promise，应用模板支持组件与 API 的自动按需导入。
- **可扩展的模块界面**：调整内置模块的表格列、操作和表单字段，或用 Vue 组件替换整个页面。
- **主题与品牌定制**：基于 Bootstrap 的 Basic Theme 支持明暗模式、响应式布局与 RTL；可调整品牌、导航和布局，也可基于共享 UI 契约开发自己的主题。
- **配套 CLI**：创建完整解决方案、为已有 ABP 项目添加 Vue UI、生成 API 代理与 CRUD 页面，以及创建模块包和释放源码。

## 快速开始

准备 Node.js 22.12 或更高版本、pnpm，以及目标 ABP 版本所需的 .NET SDK。下面以 MongoDB 后端为例；完整工具要求见[环境准备](https://abpvue.liangshiwei.com/zh/guide/prerequisites)。

安装官方 ABP CLI 和本项目的 CLI，已安装的工具可以跳过：

```bash
dotnet tool install -g Volo.Abp.Studio.Cli
npm install -g @lsw-abpvue/cli
```

### 创建项目

创建 ABP 后端与 Vue 前端：

```bash
abpv new Acme.MyApp -d mongodb
```

`abpv` 使用 ABP 官方 CLI 的 `no-ui` 模板创建后端，再添加 Vue 前端。目录结构与 ABP Angular 方案保持一致，前端目录使用 `vue/`：

```text
Acme.MyApp/
├── aspnet-core/
│   ├── src/     # ABP 后端项目
│   └── test/    # 后端测试
└── vue/         # Vue 前端
```

按[创建解决方案](https://abpvue.liangshiwei.com/zh/guide/new-solution#start-backend)准备 MongoDB、安装后端静态资源、初始化数据库并启动后端，然后在另一个终端启动 Vue：

```bash
cd Acme.MyApp/vue
pnpm dev
```

打开终端输出的地址即可进入应用。[BookStore 教程](https://abpvue.liangshiwei.com/zh/tutorials/)将带你实现图书列表、创建与编辑表单、权限和本地化，完成一个业务功能。

### 接入已有项目

在已有 ABP 解决方案根目录，先预览变更，再添加 Vue 前端：

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
abpv switch-ui --mode keep --port 5173
```

`--mode keep` 保留原有 UI 目录。后端配置与启动步骤见[接入已有解决方案](https://abpvue.liangshiwei.com/zh/guide/existing-solution)；从 Angular 转换业务页面可参考[迁移指南](https://abpvue.liangshiwei.com/zh/guide/angular-migration)。

## 应用模块

模块提供可直接使用的页面、对话框和扩展入口，使用相应 ABP 后端模块的 API、权限与本地化资源。npm 包统一使用 `@lsw-abpvue/*` 命名。

### 开源与基础模块

| 模块 | 主要能力 |
| --- | --- |
| [账户（Account）](https://abpvue.liangshiwei.com/zh/modules/account) | 登录、注册、找回密码、个人资料与修改密码 |
| [身份管理（Identity）](https://abpvue.liangshiwei.com/zh/modules/identity) | 用户、角色及权限分配 |
| [租户管理（Tenant Management）](https://abpvue.liangshiwei.com/zh/modules/tenant-management) | 租户管理、连接字符串与租户功能 |
| [权限管理](https://abpvue.liangshiwei.com/zh/modules/permission-management) | 按组浏览权限，管理用户与角色的授权 |
| [功能管理](https://abpvue.liangshiwei.com/zh/modules/feature-management) | 功能分组、功能值编辑与校验 |
| [设置管理](https://abpvue.liangshiwei.com/zh/modules/setting-management) | 设置分类、邮件配置与模块设置扩展 |

### Pro 模块

使用以下模块需要具备包含相应模块的 [ABP 商业订阅](https://abp.io/pricing)，并在后端安装对应的商业模块。

| 模块 | 主要能力 |
| --- | --- |
| [账户 Pro](https://abpvue.liangshiwei.com/zh/modules/account-pro) | 账户页面、2FA、关联账户、个人安全日志与账户设置 |
| [身份管理 Pro](https://abpvue.liangshiwei.com/zh/modules/identity-pro) | 用户与角色、组织单元、声明类型、安全日志、会话与导入导出 |
| [SaaS](https://abpvue.liangshiwei.com/zh/modules/saas) | 租户、版本、功能分配与租户管理操作 |
| [审计日志](https://abpvue.liangshiwei.com/zh/modules/audit-logging) | 请求审计、操作详情与实体变更历史 |
| [语言管理](https://abpvue.liangshiwei.com/zh/modules/language-management) | 语言管理与本地化文本编辑 |
| [文本模板管理](https://abpvue.liangshiwei.com/zh/modules/text-template-management) | 模板内容编辑、本地化与恢复默认内容 |
| [OpenIddict Pro](https://abpvue.liangshiwei.com/zh/modules/openiddict-pro) | 客户端应用、授权流程、回调地址与 Scope 管理 |
| [GDPR](https://abpvue.liangshiwei.com/zh/modules/gdpr) | 个人数据请求、下载与 Cookie 同意 |
| [聊天](https://abpvue.liangshiwei.com/zh/modules/chat) | 联系人、会话、实时消息与未读提醒 |
| [文件管理](https://abpvue.liangshiwei.com/zh/modules/file-management) | 目录导航、文件上传下载、分享与资源权限 |
| [CMS Kit Pro](https://abpvue.liangshiwei.com/zh/modules/cms-kit-pro) | 订阅、投票、FAQ、页面反馈与 URL 转发 |

账户与账户 Pro、身份管理与身份管理 Pro、租户管理与 SaaS 分别按后端选择一套。各模块的接入方式、路由与 key、权限与配置、定制示例见[模块文档](https://abpvue.liangshiwei.com/zh/modules/)。

## `abpv` CLI

`abpv` 和 `abpvue` 调用同一个 CLI。

| 命令 | 作用 |
| --- | --- |
| `new` | 创建 ABP 后端和 Vue 前端 |
| `switch-ui` | 为已有解决方案添加 Vue 前端 |
| `proxy` | 生成类型化服务、DTO、校验器和权限名 |
| `generate` | 根据后端业务 API 生成 CRUD 页面 |
| `add-package` | 将已安装包的源码释放到项目中 |
| `create-lib` | 创建可复用的模块 UI 包 |
| `doctor` | 诊断环境、后端和认证配置 |
| `update` | 更新前端包版本配置并执行迁移 |

完整命令、参数与示例见 [CLI 手册](https://abpvue.liangshiwei.com/zh/cli/)。

## 开发与定制

| 你想做什么 | 阅读文档 |
| --- | --- |
| 完整实现一个业务功能 | [BookStore 教程](https://abpvue.liangshiwei.com/zh/tutorials/) |
| 理解配置、认证、依赖注入等机制 | [框架专题](https://abpvue.liangshiwei.com/zh/framework/) |
| 使用表格、表单、模态框等组件 | [组件文档](https://abpvue.liangshiwei.com/zh/components/) |
| 调整模块页面与扩展字段 | [扩展系统](https://abpvue.liangshiwei.com/zh/concepts/extensions) |
| 调整应用外观或开发主题 | [定制 Basic Theme](https://abpvue.liangshiwei.com/zh/customization/basic-theme) · [创建主题](https://abpvue.liangshiwei.com/zh/customization/create-theme) |

欢迎通过 [GitHub Issues](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/issues)报告问题或提出建议，也欢迎贡献代码。参与开发可从[源码开发指南](https://abpvue.liangshiwei.com/zh/guide/source-code)和 [Playground](playground/) 开始。

## 许可证

Lsw.Abp.VueUI 使用 [MIT 许可证](LICENSE)。
