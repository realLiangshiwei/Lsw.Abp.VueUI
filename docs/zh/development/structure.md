# 项目结构

生成的解决方案区分后端、应用代码、生成客户端和已安装的框架包。明确文件的归属，才能选择可持续维护的修改方式：配置模块、扩展页面，或者接管释放到项目中的源码。本文介绍标准应用；可复用包见[模块开发](/zh/development/module-development)。

## 解决方案与前端根目录

```text
Acme.BookStore/
├── aspnet-core/
│   ├── src/
│   └── test/
└── vue/
    ├── src/
    │   ├── main.ts
    │   ├── startup.ts
    │   ├── env.ts
    │   ├── routes.ts
    │   ├── pages/
    │   └── proxy/
    ├── public/dynamic-env.json
    ├── abp-auto-imports.ts
    ├── vite.config.ts
    └── package.json
```

完整解决方案将 Vue 应用放在与后端并列的 `vue/` 中。只生成前端的 `new --no-backend` 会直接把前端文件写入指定输出目录。前端命令在其 package.json 所在目录运行，不是在后端解决方案根目录运行。

普通应用包含欢迎页和选中的模块 UI。图书、作者属于通过 `--sample-crud` 启用的示例应用功能，不是框架服务的前提。命令组合见 [CLI](/zh/cli/)。

## 应用自行维护的文件

| 位置 | 职责 | 典型修改 |
| --- | --- | --- |
| `src/main.ts` | 组合 providers、路由、主题并创建应用 | 选择和配置已安装能力 |
| `src/startup.ts` | 模板的启动失败状态与展示支持 | 调整宿主的启动反馈 |
| `src/env.ts` | 内置环境默认值与开发期适配 | 设置应用默认配置 |
| `public/dynamic-env.json` | 公开的部署期配置 | 将构建产物连接到部署服务 |
| `src/routes.ts` | 应用路由和导航元数据 | 添加业务页与策略要求 |
| `src/pages/` | 应用的 Vue 页面 | 实现业务流程 |
| `src/proxy/` | 生成的应用契约 | 后端契约变化后重新生成 |
| `abp-auto-imports.ts` | 构建期 API、组件导入预设 | 添加明确的应用级导入快捷方式 |
| `vite.config.ts` | 构建插件、开发代理和源码解析 | 调整开发与构建行为 |

模板中的 provider 清单随所选模块变化。移动初始化或插件安装位置前先阅读[启动流程](/zh/development/startup)。功能专属状态放在功能附近，共享应用状态放在服务中，秘密保留在服务器上。

## 已安装模块的入口

模块包区分轻量的 `/config` 注册入口、类型化的 `/proxy` 客户端和主 UI 入口。启动时可以注册策略、菜单和配置，而无需提前导入每个页面。`lazyRoutes` 在导航需要时加载 UI。

内置模块代理属于各模块包，应用代理放在 `src/proxy/`。使用 `@lsw-abpvue/identity/config` 等公开入口，不要引用包内的私有源码路径。安装包不会自动注册路由、初始化器或主题实现。选中模块的 config provider、懒加载路由与必需 CSS 应保持一致。

业务模块消费主题契约，不依赖具体主题。peer dependencies 让定义 token 的包保持单一物理实例。参见[包与依赖](/zh/concepts/packages)及[主题](/zh/concepts/themes)。

## 生成契约与源码归属

将 `src/proxy` 视为生成器维护的代码。编排和适配逻辑写在旁边，不要手改生成 DTO。后端契约变更需要重新生成代理并编译使用它的应用；只修改 TypeScript 接口无法改变服务端响应。

`add-package --with-source-code` 将包的源码副本与对应解析配置放入应用。从释放后起，这些文件由应用维护。排查实际加载哪个副本时，要一起检查 TypeScript paths、Vite aliases 和依赖去重。如果构建仍解析到已安装包，本地文件的修改不会生效。

普通定制优先考虑 provider 选项、公开扩展点和组件替换，再决定是否接管全部实现文件。不同方式的维护成本不同，边界见[源码](/zh/guide/source-code)与[扩展系统](/zh/concepts/extensions)。

## 前后端的职责边界

后端模块提供业务契约、授权、有效设置、功能和资源，模块 UI 包通过 ABP 与业务端点消费契约。

CLI 仅为所选模块准备额外后端本地化，使用后端辅助流程合并这些输入；公开 UI 文化文件另行配置。参阅[本地化](/zh/concepts/localization)和[后端集成](/zh/guide/backend)。
