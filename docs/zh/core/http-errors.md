# HTTP 错误与用户反馈

传输失败、业务拒绝、字段验证和成功操作需要不同反馈。Core 报告 RestService 失败，theme-shared 选择处理器，Basic Theme 提供可见宿主。每个失败应有明确报告归属，同时保留调用方的编辑/查询状态。

## 错误传播与调用方职责

即使全局处理器已经展示错误，请求 Promise 仍会拒绝。页面通过 catch 保留输入、结束忙碌状态或展示查询重试状态，不代表必须再弹一条通知。成功保存可以通知并关闭，失败保存应保留编辑器和服务端验证。

AbpHttpError 包含状态/响应头、解析后的 ABP 错误及原始响应或传输原因。错误字段包括 code、message、details、validationErrors 和可选 data。业务错误正文具有独立含义，不能把所有失败压缩成 HTTP 数字提示。

## 默认处理链

| 优先级 | 处理器 | 职责 |
| --- | --- | --- |
| 10 | AuthenticationErrorHandler | 安装认证后仍出现的 401 |
| 20 | TenantResolveErrorHandler | 后端租户解析错误头 |
| 30 | ValidationErrorHandler | 已注册活动表单对应的 400 字段错误 |
| 40 | AbpFormatErrorHandler | 通过一次错误对话框展示 ABP 错误 |
| 50 | StatusCodeErrorHandler | 未被前项认领的 401/403/404/500 错误页 |
| 99 | UnknownStatusCodeErrorHandler | 剩余状态和传输失败 |

数字小的先执行，第一个匹配项负责处理。没有已注册表单的验证响应会继续向后，以便仍有可见反馈。OAuth 续期/重放先在 HTTP 链中执行，剩余失败才报告到这里。

## 连接字段验证

通过 useServerValidation(form) 注册实现验证目标契约的表单。处理器把后端成员错误交给活动表单，无法匹配的错误保留在表单级展示。嵌套编辑器需要明确活动目标，不能让无关表单争抢同一响应。

失败时保留草稿，并通过支持的表单 API 显示错误。客户端验证改善体验，不取消后端验证。设置 skipHandleError 的自定义请求也会跳过自动字段分发，必须明确接管。

## 增加专用处理器

<<< ../../examples/custom-error-handler.ts

示例以优先级 35 注册 429 处理器，先于通用 ABP 错误处理。链初始化前把 rateLimitProvider 加到根宿主提供者中。处理器在构造时获取服务，后续回调使用已持有引用。

canHandle 应准确描述由自己接管的条件。handle 可以返回 Promise，但完成后不会继续处理链。全匹配条件会阻止后项执行。根处理器集合经过解析/缓存，事后在子注入器添加提供者不会重建根链。

## 局部接管单次请求

skipHandleError: true 阻止自动报告，不改变拒绝、令牌附加或 401 续期策略。调用方可以把预期错误映射为本地化字段/查询状态，也可以在确认请求仍属于当前上下文后，显式交给 HttpErrorHandlerService.handle(error)。

不要既在行内或 toast 展示同一业务错误，又交给错误对话框链。已自动报告的请求也不应在 catch 再报告。预期认证失败需要分别协调认证错误过滤与请求报告策略，它们不是同一个开关。

## 错误页、恢复与未知写入

ErrorPageService.show({ status, title, details, showHome }) 设置共享错误页状态，clear() 清除。Basic Theme 负责渲染，自定义布局也需要等效反馈。查询局部重试可以保留已有数据并重读，不必把每次失败变成整页错误。

网络中断或取消不能证明写入未提交。应保留草稿/结果上下文，并在允许危险重试前检查服务端。区分重读失败查询与重复已经成功的保存，取消及旧会话失败也不能在新用户界面弹出反馈。

## 相关请求行为

为可见反馈选择一个持有者：全局处理器、已注册表单或明确由调用者处理的请求。[HTTP](/zh/core/http)说明请求报告标记，[故障排查](/zh/guide/troubleshooting)说明请求失败。
