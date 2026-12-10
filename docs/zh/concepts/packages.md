# 包结构

按所需代码选择入口：启动配置、延迟页面或类型化 HTTP 客户端。框架包通过 peer 共享依赖。

## 公开入口

| 入口 | 内容 |
| --- | --- |
| @lsw-abpvue/identity/config | 启动与菜单配置 |
| @lsw-abpvue/identity | 路由、页面与扩展契约 |
| @lsw-abpvue/identity/proxy | 服务与 DTO |
| 已导出的 /common | 轻量共享 token、模型 |

config 可以注册延迟设置组件，业务页在导航时加载。create-lib 为新模块采用同样入口结构。

## 依赖层次

| 层次 | 职责 |
| --- | --- |
| utils / core | 工具、DI 与框架状态 |
| oauth | 认证集成 |
| theme-shared | 依赖 Core 的 UI、服务契约 |
| components | 表格、表单与扩展组合 |
| theme-basic | 具体控件、布局及视觉依赖 |
| 业务模块 | 模块路由、页面、配置与代理 |

模块导入共享 UI 契约，主题持有自身 UI 库。纯映射入口 core/object-extensions 供运行时控件与 CLI 诊断共用。

## 构建可复用包

将平级框架包声明为 peer，让宿主解析每个 Symbol token 的同一实例。包发布 ESM、声明与导出的样式，修改公开入口时验证打包产物。

[模块开发](/zh/development/module-development)说明创建和宿主安装，[DI](./dependency-injection)说明实例归属，[测试](/zh/development/testing)说明消费检查。
