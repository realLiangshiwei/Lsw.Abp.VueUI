# 从 Angular 迁移

迁移保留 ABP 后端契约，更换前端实现。后端 DTO、权限表达式、本地化 key 和公开替换 key 可以复用；Angular 组件、injectable、RxJS 管道和模板需要有意识地改写为 Vue，`switch-ui` 不会自动翻译。

## 迁移期间保留两套前端

```bash
abpv switch-ui --mode keep --port 5173 --dry-run
abpv switch-ui --mode keep --port 5173
```

检查预览，使用 DbMigrator 更新 OpenIddict 客户端，允许两套来源。在迁移业务页前，先验证 Vue 登录与一个内置模块。对应 Vue 流程通过相同后端场景前，保留原前端可用。见[接入已有解决方案](./existing-solution)。

## 保留后端术语

沿用端点路径、DTO 字段、本地化资源与 key、授权策略。`A || B`、`A && B` 保留策略语义。`Identity.UsersComponent` 等可替换组件值是互操作契约，不是需要按 Vue 风格重命名的类名。

使用 Vue CLI 重新生成业务代理，不要复制 Angular 生成的服务。DTO 形状来自后端，但调用返回 Promise，使用 Vue 客户端请求选项。模块包已经导出代理时，不额外生成第二套内置模块代理。

## 转换编程方式

| Angular 方式 | Vue UI 对应方式与影响 |
| --- | --- |
| Injectable 类与装饰器 | `defineService` 工厂与导出的服务 token，通过 provider 注册。 |
| `getOne` / `getOne$` | 一套 `ComputedRef` API，`.value` 读取当前快照。 |
| Observable 请求 | Promise 与 `AbortSignal`，安排请求取消和旧结果保护。 |
| 权限结构指令 | `AbpPermission` 或 `usePermission`，服务端仍验证授权。 |
| 本地化管道 | 响应式 `$t()` / 本地化服务。 |
| 单元格渲染的 `TemplateRef` | 作用域插槽或类型化 Vue 组件。 |
| 返回 HTML 的单元格解析器 | 默认纯文本，富单元格使用组件。 |
| 组件级 ListService | 组件作用域内的 `useListService()`。 |
| SubscriptionService | Vue effect scope 与 `useSubscriptions` 清理。 |
| `loadChildren` | `lazyRoutes()` 配合模块路由工厂。 |
| 路由 resolve | `withResolvers()` 等守卫与解析器集成。 |
| 绑定特定 UI 库的主题契约 | `theme-shared` 公共契约，具体控件实现属于主题。 |

Token 依赖 JavaScript Symbol / 对象身份。共享包必须只有一份实例；重复安装的副本即使打印名称一样，也可能导致注入失败。不要按名称在本地重新定义同一个 token。

## 每次迁移一个业务切片

先选择只读页面，生成业务代理，添加保留原权限与本地化元数据的路由，完成查询、加载和空状态。列表行为一致后再添加编辑。写操作要保留验证消息、并发戳、扩展属性与租户上下文。

应用自己的 Vue 页面可以直接定义列与控件。原 Angular 页面可扩展，不代表新应用的每一页都必须引入贡献者系统。扩展可复用或内置模块时再用贡献者，迁移配置前核对实际模块选项类型；PRO 模块的扩展 map 并不全部相同。

完整替换页面时，明确新页复用哪些默认命令、模态框与扩展上下文。仅注册替换 key 不会重建原页面全部行为。见[组件替换](/zh/customization/replacement)。

## 验证行为一致性

使用相同账号与租户检查两套前端：菜单、拒绝访问的路由、筛选排序分页、创建更新验证、冲突、取消、刷新与退出；再检查窄屏、RTL 和语言切换。比较业务结果，而不是 DOM 标记或 CSS 类名。

阅读[依赖注入](/zh/concepts/dependency-injection)、[路由与菜单](/zh/concepts/routes-and-menu)、[本地化](/zh/concepts/localization)、[API 代理](/zh/guide/backend)理解完整 Vue 契约。[模块文档](/zh/modules/)说明各模块差异与接入要求。
