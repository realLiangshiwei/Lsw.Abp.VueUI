---
prev:
  text: 接入已有解决方案
  link: /zh/guide/existing-solution
next:
  text: 路由与导航
  link: /zh/concepts/routes-and-menu
---

# 从 Angular 迁移

让 Angular 和 Vue 连接同一个 ABP 后端，从一张只读列表开始迁移。可以沿用后端接口、DTO、权限和本地化资源。组件、模板、服务和 RxJS 管道需要用 Vue 重新实现。

## 并行运行 Angular 和 Vue {#迁移期间保留两套前端}

按[接入已有解决方案](./existing-solution)添加 Vue。假设 Angular 使用 4200 端口，预览和执行 `switch-ui` 时都带上 `--mode keep --port 5173`。如果已有 Vue 前端，跳过生成步骤。

1. [核对后端配置](./existing-solution#同步后端与客户端数据库)，确认两套前端的来源和回调地址都已登记。
2. [启动 Vue](./existing-solution#启动并验证-vue)，在同一租户下用同一个账号分别登录两套前端。
3. 打开 **Users**（`/identity/users`），对比用户列表和可用操作。未启用身份管理时，选择两边都能访问的模块。

## 复用后端约定 {#保留后端术语}

保留端点路径、DTO 字段、本地化资源名和键名。内置模块可直接使用包自带的代理，应用自己的服务用 Vue UI CLI [重新生成代理](./backend)。替换组件时，沿用 `Identity.UsersComponent` 等公开键名的原始拼写。

例如，用户列表需要 `AbpIdentity.Users` 权限，创建用户还需要 `AbpIdentity.Users.Create`。在 Vue 组件的 `<script setup>` 中可以这样检查创建权限。

```ts
import { usePermission } from '@lsw-abpvue/core';

const permission = usePermission();
const canCreate = permission.isGrantedRef('AbpIdentity.Users.Create');
```

给创建按钮加上 `v-if="canCreate"`，权限变化时按钮会随之显示或隐藏。后端仍会对请求独立授权。`A || B` 和 `A && B` 等[权限表达式](/zh/concepts/permissions)的含义不变。

## Angular 与 Vue API 对照 {#转换编程方式}

### 数据和服务

| Angular | Vue UI |
| --- | --- |
| 根级 `@Injectable` 服务 | 用 `defineService()` 定义服务，通过 Core 的 `inject()` 获取实例。 |
| `getOne` / `getOne$` | `useConfigState().getOne('currentUser')` 返回 `ComputedRef`，脚本中用 `.value` 读取。 |
| HTTP Observable | 代理返回 Promise。用 `AbortSignal` 取消请求，避免旧结果覆盖新结果。 |
| `SubscriptionService` | 通过 `useSubscriptions().add()` 注册取消订阅的函数，作用域销毁时自动执行。 |
| 组件级 `ListService` | 在组件中调用 `useListService()`，用 `hookToQuery()` 绑定分页查询。 |

[依赖注入](/zh/concepts/dependency-injection)按 Symbol 识别服务。请导入包导出的 token，并确保共享包只有一份实例。重新创建同名 token 会得到不同的 Symbol。

### 模板和路由

| Angular | Vue UI |
| --- | --- |
| 权限指令 | 用 `AbpPermission` 组件包裹内容，或用 `usePermission()` 检查权限。 |
| 本地化管道 | 在模板中调用 `$t()`，在脚本中使用[本地化服务](/zh/concepts/localization)。 |
| 单元格模板 | 默认显示纯文本。复杂内容使用作用域插槽或组件。 |
| `loadChildren` | 用 `lazyRoutes()` 加载模块路由。 |
| 路由 `resolve` | 用 `withResolvers()` 在进入路由前执行解析器。 |
| 主题控件 | 模块依赖 `theme-shared` 契约，由当前主题实现控件。 |

## 逐页迁移业务功能 {#每次迁移一个业务切片}

1. 为只读列表[注册路由和菜单](/zh/concepts/routes-and-menu)，分别设置权限和本地化键。
2. 接入查询，处理加载中、空列表和请求失败三种状态。对照原页面检查筛选、排序和分页。
3. 列表结果一致后，再加入编辑功能。保留表单校验消息，提交时带上并发戳和扩展属性，并核对当前租户。

自己的业务页面可以直接定义列和控件。扩展内置模块时，先按模块的选项类型配置[贡献者](/zh/concepts/extensions)。如果需要[替换整个组件](/zh/customization/replacement)，请在新组件中实现仍需保留的操作、弹窗和扩展行为。

## 验证迁移结果 {#验证行为一致性}

用同一租户下权限不同的账号核对菜单、受限路由和写操作。检查表单校验、编辑冲突、取消、刷新和退出登录，再测试窄屏、从右到左的布局（RTL）和语言切换。对应流程验证通过后，再停用 Angular 页面。
