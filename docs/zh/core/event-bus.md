# 应用内事件总线

EventBusService 将应用中已经完成的变更通知给独立消费者。例如目录更新后可以通知仪表盘，而无需依赖仪表盘的具体实现。事件是带类型载荷的应用内通知，不是持久消息，也不是代表工作流完成的 Promise。

## 何时使用事件

| 关系 | 优先方式 |
| --- | --- |
| 父子交换值 | props、emits、v-model |
| 页面刷新自身查询 | 显式本地方法 |
| 读取当前值 | 服务状态和 computed ref |
| 独立模块响应已完成变更 | EventBusService |
| 调用方需要结果或顺序完成 | await 方法 |
| 语言、HTTP、会话已有通知 | 对应的现有监听契约 |

不要把登录、token 刷新或配置初始化改成无人等待的事件工作流。这些流程需要顺序和可观察的失败。保留 onLanguageChange 等已有通知，不要为相同契约再造一套事件。

## 定义并共享唯一 token

<<< ../../examples/foundation-events.ts

导出的 token 标识事件，description 仅用于诊断。即使 description 相同，再次调用 `defineEvent` 也会创建不同 Symbol，无法通知原监听器。发布者与订阅者必须从所属模块的 `/config` 等轻量入口导入同一 token。

这个共享组合式函数在 setup 中调用。它注册随组件清理的订阅，并在调用 refresh 前过滤租户上下文。变更调用方仅在后端确认成功、且原上下文仍有效后，才调用返回的回调发布。它演示小型通知，不代替消费者的首次查询、权限检查或查询取消。

载荷携带消费者判断是否刷新所需的标识、原因和身份上下文，避免凭据或完整可变 DTO。TypeScript 在编译期检查载荷形状，不验证外部数据的运行时有效性。

## 投递与顺序语义

`on(event, handler)` 返回退订函数。`emit(event, payload)` 返回 void，按注册顺序调用当前监听器。每次 emit 使用监听器快照：投递中新增的监听器等下次 emit，轮到之前已被移除的监听器会跳过。嵌套 emit 是同步调用。

异步处理器在被调用时开始执行，但 emit 不等待其 Promise，也不聚合结果。因此完成顺序不必等于调用顺序。后续步骤依赖完成状态时，使用显式 await 方法。

总线没有历史重放、最新值保留、持久化、跨标签页广播、服务端传输或投递确认。消费者挂载时自行读取初始状态，之后把事件当作刷新提示。任务进入队列不等于业务变更已完成。

## 作用域与监听器清理

默认 EventBusService 归根注入器所有。使用该根的消费者共享总线，不同应用根相互隔离。宿主有意提供本地总线实现时，通信双方必须解析到同一实例。token 的诊断名称不能连接不同注入器实例。

组件使用 useSubscriptions 收集订阅，服务使用 onServiceDestroy 注册退订：

```ts
import { EventBusService, inject, onServiceDestroy } from '@lsw-abpvue/core';
import { DOCUMENTATION_BOOK_CHANGED } from './foundation-events';

const events = inject(EventBusService);
const unsubscribe = events.on(DOCUMENTATION_BOOK_CHANGED, payload => {
  console.info('Book changed:', payload.id);
});
onServiceDestroy(unsubscribe);
```

第二段示例放在服务工厂中，事件导入路径调整为模块实际公开入口。销毁总线会清空监听器，并忽略之后的 on、emit。销毁某个订阅者应仅退订对应监听器，不要销毁共享的根总线。

## 监听器失败与报告

监听器抛错或返回的 Promise 拒绝时，会包装为包含 eventDescription 和 cause 的 EventHandlerError，并传给 EVENT_BUS_ERROR_HANDLER。一个监听器失败不会阻止其余监听器。默认报告器使用 console.error。

宿主需要应用遥测时，可注册根报告器：

```ts
import { EVENT_BUS_ERROR_HANDLER, type EventHandlerError, type Provider } from '@lsw-abpvue/core';

export const eventErrorProvider: Provider = {
  provide: EVENT_BUS_ERROR_HANDLER,
  useValue: (error: EventHandlerError) => {
    console.error(error.eventDescription, error.cause);
  },
};
```

在根总线首次解析前添加 eventErrorProvider。报告器可以返回 Promise。报告器自身失败会被捕获，并与原事件错误一起写入控制台。报告不能让已经成功的业务变更重新变成失败；查询失败由拥有该查询的消费者展示。

## 安全刷新消费者

响应前对比事件中的用户、租户上下文与当前上下文，并重新检查相关策略。写入或查询途中上下文可能已变更。不要在生成代理或通用 HTTP 拦截器中发布业务事件：该层无法判断全部业务步骤是否完成，也不知道通知属于哪个上下文。

多次变更只需要同一次刷新时，合并突发通知。查询期间收到变更，应安排补查或取代旧查询，避免让过期响应成为最终状态。将[请求生命周期](/zh/utilities/requests)工具与消费者的实际状态模型结合。

投递似乎丢失时，检查 token 身份、解析出的总线实例、订阅生命周期，以及是否先发布后订阅。出现重复读取时，检查是否重复订阅，以及使用直接的父子调用是否更能表达实际关系。
