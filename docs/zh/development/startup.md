# 应用启动

应用启动会建立服务容器、恢复浏览器会话，并在普通业务页面渲染前取得后端应用描述。执行顺序属于应用契约：权限、租户、文化和用户身份必须描述同一个会话。

## 宿主与提供者

生成的应用已经包含完整宿主。下面使用显式导入展示边界，复用配套 App 和路由示例，不要求整体覆盖生成的宿主。

<<< ../../examples/startup.ts

<<< ../../examples/App.vue

<<< ../../examples/routes.ts

Core 提供框架服务，路由提供导航集成，OAuth 实现认证，主题提供控件与布局，模块配置提供者注册导航与设置。在渲染主题契约控件前安装主题。配置入口保持轻量，延迟路由在访问时加载页面实现。

## 启动顺序

1. 解析部署环境，创建 Vue 应用和根注入器。
2. 把注入器交给 Vue，执行可选的 createAbpApp setup 回调。
3. 串行执行初始化器。Core 恢复会话语言/租户、解析 URL 租户、初始化认证，再读取应用配置和文化文案。
4. 检查恢复的认证状态，协调后端生效的租户与文化。
5. 执行应用设置钩子，安装路由、主题和全局属性。
6. 返回宿主，由调用方执行 mount。

这个顺序避免受保护页面或菜单读取匿名或其他租户的权限。自定义初始化器需要参与启动等待时，应返回对应 Promise；未返回的后台工作不能延迟挂载。

## 注册应用级工作

有顺序的服务工作使用 `provideAppInitializer`，需要 Vue 应用对象的集成使用 `provideAppSetup`。两者都可以返回 Promise，但要在 await 前同步取得依赖。`setup(app, injector)` 选项在初始化器之前执行，只用于该阶段已经必须存在的前置集成；`provideAppSetup` 则在初始化之后执行。

提供者顺序有两种含义：普通 Token 后项覆盖前项，多值 Token（例如初始化器）按顺序追加。导航或服务覆盖项放在默认项之后。Setting Management 必须先于依赖其页签注册表的贡献者，包括 Feature Management 与所选 PRO 设置。

## 跳过内置初始化

```ts
import { provideAbpCore, withOptions } from '@lsw-abpvue/core';

const core = provideAbpCore(withOptions({
  environment,
  skipGetAppConfiguration: false,
  skipInitAuthService: false,
}));
```

两个选项默认均为 false。`skipGetAppConfiguration` 表示宿主自行提供当前应用配置，不会自动生成已认证权限。`skipInitAuthService` 表示认证初始化由宿主负责，注册 OAuth 不代表需要再初始化一次。这些选项面向集成和测试，不用于绕过后端不可达。即使页面可以挂载，缺失配置仍可能使菜单为空、权限检查为 false。

## 失败处理与重试

初始化器被拒绝时，createAbpApp 随之拒绝；注册 provideAppInitErrorHandler 后，后续初始化器仍运行，宿主可以展示启动失败界面。

模板保留错误并提供重试。定制宿主时保留这条路径，重试已有初始化流程。[故障排查](/zh/guide/troubleshooting)说明环境、租户、认证和配置阶段失败。

## 卸载与扩展

Vue 应用卸载时，createAbpApp 销毁根注入器。服务通过 onServiceDestroy 清理，组件工作通过 Vue 作用域清理。

宿主插件、模块配置提供者和页面状态分别由对应层持有，参阅 [DI](/zh/concepts/dependency-injection)和[项目结构](/zh/development/structure)。
