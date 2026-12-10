# 请求生命周期

请求尚未结束时，页面可能已离开，筛选条件也可能已经变化。请求生命周期工具明确这些归属关系：取消请求尝试终止工作，最新结果控制防止旧数据覆盖，防抖延迟调用，订阅集合负责监听器清理。它们分别解决不同问题。

## 选择对应的协调机制

| 需求 | 工具 | 关键边界 |
| --- | --- | --- |
| 新查询取代旧查询 | useLatest | 将 signal 传入传输层，忽略 undefined 结果 |
| 等待输入停顿 | useDebounceFn | 延迟开始调用，不会终止已运行请求 |
| 组件释放时清理多个监听器 | useSubscriptions | 收集监听器返回的退订函数 |
| 页面释放时停止请求 | AbortController 或 useLatest.cancel | 显式注册释放动作 |
| 查询分页、排序表格 | useListService | 已内置列表查询协调 |

在同步 setup 或工厂中解析服务，再由回调捕获它们。这些工具不会让异步回调拥有注入上下文。参见 [DI](/zh/concepts/dependency-injection) 与 [HTTP](/zh/core/http)。

## 最新结果的语义

`useLatest<T>()` 返回 `run(fn)` 与 `cancel()`。开始 run 会中止上一个 controller，并向新函数传入独立的 AbortSignal。当前结果以 T 返回；已中止或被取代的 run 返回 undefined，即使底层操作拒绝也是如此。当前 run 的真实失败仍然拒绝。

赋值前检查结果是否为 undefined。不要因过期操作结束而清除有效数据。将 signal 传给代理或 RestService，让传输层配合取消；即使传输层忽略 signal，过期返回值也会被抑制。

此工具不会自动注册 Vue 释放回调。组件作用域清理或服务的 `onServiceDestroy` 中应调用 cancel。取消不能回滚后端写入，也不能证明服务端未收到请求。它适合可被替代的读取，不是事务机制。

## 组合防抖与取消

<<< ../../examples/foundation-requests.ts

在 setup 调用并绑定 filter、items、error。安装 [catalogue 后端](/zh/development/example-backend)，授予 AbpIdentity.Users。示例读取前十条匹配。

筛选变化立即取消当前读取，250 ms 后发起新搜索。用户、租户或权限变化取消计时器与读取，清理旧状态，在仍获授权时重载；revision 检查同时保护 await 结果后的发布。

skipHandleError 表示组合函数展示本地错误。useDebounceFn 返回带 cancel 的 void 函数，计时器随 Vue 作用域清理。

## 明确监听器的释放归属

`useSubscriptions()` 返回 add(...unsubscribes) 与 clear()。将 `LocalizationService.onLanguageChange`、会话监听器或 `EventBusService.on` 等 API 返回的函数加入其中。clear 执行已收集的退订函数并清空集合，Vue 作用域释放时会自动调用。

DI 所有的服务使用 `onServiceDestroy` 注册退订，或显式把集合的 clear 连接到此钩子。服务工厂不会自动拥有恰好请求它的那个组件的 Vue 作用域。手动创建的注入器也需要由所有者调用 destroy。

如果订阅捕获临时组件，不要在根服务中无限累积它们。在不销毁页面的情况下替换上下文时，可以提前 clear。
