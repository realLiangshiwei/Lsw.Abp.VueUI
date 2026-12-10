# 服务与组合式函数

注入服务用于共享行为和状态，组合函数用于 Vue setup 集成或页面本地状态。下表将各框架 API 连接到相应专题。

## 先确定归属，再选择 API

| 关注点 | 建议的归属 | 原因 |
| --- | --- | --- |
| 当前用户、策略、有效设置 | 已有框架服务 | 保持一个会随刷新更新的来源 |
| 可复用应用规则或共享状态 | 注入的应用服务 | 依赖与生命周期明确 |
| 筛选文字、选中行、模态框状态 | 组件或组合式函数作用域 | 离开页面时一并释放 |
| 父子之间的值与事件 | props、emits、v-model | Vue 可以直接表达关系 |
| 向独立消费者通知已完成变更 | EventBusService | 发布方不拥有消费者的行为 |
| 需要结果或等待完成的流程 | 显式调用并 await 的方法 | 调用方能观察成功和失败 |

无状态转换使用普通函数即可，不是每个辅助函数都需要注入。避免在全局 store 中复制框架状态：复制的授权或租户 id 可能在原始状态刷新后仍然过期。

## 先捕获服务，再响应事件

```ts
import { inject, PermissionService, RestService, type PagedResultDto } from '@lsw-abpvue/core';
import { computed } from 'vue';

const rest = inject(RestService);
const permission = inject(PermissionService);
const canRead = computed(() => permission.isGranted('AbpIdentity.Users'));

const readCatalogue = () => rest.request<never, PagedResultDto<{ id: string; name: string }>>({
  method: 'GET',
  url: '/api/app/documentation-catalog',
  params: { skipCount: 0, maxResultCount: 10 },
});
```

把这些代码放在 `<script setup>`，或由 setup 同步调用的组合式函数中。这里的端点是应用示例，不是框架 API。`readCatalogue` 保存了服务引用，因此可以稍后执行。不要在点击事件、await 之后或者模块顶层调用 `inject`。

服务的响应式属性是 ref 或 computed ref。脚本中读取 `.value`，Vue 模板在适用位置自动解包。快照适合单次命令式判断；需要跟随后续配置刷新变化的 UI 应使用 computed 或服务提供的响应式辅助方法。

## 查阅各主题的完整说明

| 主题 | 公开 API | 文档 |
| --- | --- | --- |
| 应用创建 | createAbpApp、provideAbpCore、provideAppInitializer | [启动流程](/zh/development/startup) |
| 依赖归属 | defineToken、defineService、inject、provideAbp | [依赖注入](/zh/concepts/dependency-injection) |
| 配置与会话 | ConfigStateService、SessionStateService、EnvironmentService | [状态](/zh/concepts/state) |
| 身份认证 | AuthService、provideAbpOAuth | [身份认证](/zh/guide/authentication) |
| 身份与租户 | useCurrentUser、useMultiTenancy | [当前用户](/zh/core/current-user)、[多租户](/zh/core/multi-tenancy) |
| 授权 | PermissionService、usePermission | [权限](/zh/concepts/permissions) |
| 设置与能力 | useSetting、useFeature | [设置与功能](/zh/core/settings-features)、[全局功能](/zh/core/global-features) |
| 语言与文本 | LocalizationService、useLocalization | [本地化](/zh/concepts/localization) |
| 导航 | RoutesService、lazyRoutes、withResolvers | [路由与菜单](/zh/concepts/routes-and-menu) |
| 服务端通信 | RestService、useRest、生成代理 | [HTTP](/zh/core/http)、[API 代理](/zh/guide/backend) |
| 独立变更通知 | EventBusService、defineEvent | [事件总线](/zh/core/event-bus) |
| 页面行为 | useListService、useAbpForm、useRecordEditor | [列表](/zh/utilities/lists)、[表单](/zh/utilities/forms)、[记录编辑器](/zh/components/record-modal) |
| UI 反馈 | useToaster、useConfirmation、usePageAlert | [通知](/zh/utilities/notifications)、[页面提醒](/zh/utilities/page-alerts) |
| 并发与清理 | useLatest、useDebounceFn、useSubscriptions | [请求生命周期](/zh/utilities/requests) |
| 模块定制 | useExtensions、ReplaceableComponentsService | [扩展系统](/zh/concepts/extensions)、[组件替换](/zh/customization/replacement) |

`useRest()` 等组合式函数解析相应服务，不会创建另一套 HTTP 栈。`useLatest()` 等页面辅助函数拥有自己的状态与清理规则。不要认为所有 `use*` 函数都采用同一种归属模型。

## provider 配置运行期行为

token 标识值或服务，provider 指定注入器如何提供它。provider 函数组合这些注册，`withXxx` 函数通常配置该 provider 的安装方式。这些是运行期 DI 概念，与后端功能值、全局功能名称以及构建期自动导入各不相同。

应用级基础设施注册到 `createAbpApp` 的 providers 中。只有确实需要局部行为时才使用组件或路由 provider。带根默认工厂的服务在根注入器解析其依赖；在子注入器覆盖某个依赖，不会重新构建根服务。见[解析与作用域](/zh/concepts/dependency-injection)。

按照 provider 契约安装能力。不要假定重复的 `withOptions` 会合并选项：core 的单一类型 feature 会拒绝重复注册，而可重复的本地化贡献有专门的处理方式。

## 负责完成状态与清理

同步解析依赖，再明确异步边界。保存成功后才显示成功反馈或发布已完成变更事件。对于可能被后续请求取代的数据，使用取消和最新结果控制。跨越身份变化提交结果前，重新检查用户与租户上下文。

组件使用 Vue 作用域释放，服务使用 `onServiceDestroy`。把监听器的退订函数和请求取消注册到正确的所有者上。根服务不应无限期保留组件的临时状态。见[请求生命周期](/zh/utilities/requests)及[事件总线](/zh/core/event-bus)。

可复用库使用公开导入和显式类型导入。应用预设能减少导入语句，但不能代替 provider 注册。使用示例前，将已安装包版本与[发布说明](/zh/release/releases)对照。
