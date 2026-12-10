# HTTP 请求

后端提供类型化业务服务时，优先使用生成代理；明确自定义请求或没有生成客户端的 API 使用 RestService。两者共用框架传输、拦截器、错误报告和等待状态。本文定义运行时语义，[API 代理](/zh/guide/backend)说明生成客户端。

## 先获取服务，再明确发送

```ts
import { inject, RestService, type PagedResultDto } from '@lsw-abpvue/core';

interface CatalogueItem { id: string; name: string; price: number }
const rest = inject(RestService);
const getCatalogue = (filter: string, signal: AbortSignal) =>
  rest.request<never, PagedResultDto<CatalogueItem>>({
    method: 'GET',
    url: '/api/app/documentation-catalog',
    params: { filter, skipCount: 0, maxResultCount: 10 },
  }, { signal });
```

目录端点来自[后端示例](/zh/development/example-backend)，不是内置框架端点。在 setup/工厂中先取得服务，再由事件调用；注入服务本身不发送请求。

`request<TBody, TResult>(request, config?)` 返回 `Promise<TResult>`，泛型描述预期请求/结果，不在运行时校验未知 JSON。保留后端 DTO 的可选与 null 语义，并在合适的应用边界验证不可信数据。

## 请求与响应数据

HttpRequestConfig 接受方法、URL、查询参数、请求体、请求头、responseType 和 signal。普通对象/数组序列化为 JSON，未显式提供时增加 Content-Type。FormData 等支持的浏览器请求体直接传递，多部分边界应由浏览器生成。

默认响应类型为 JSON，text、blob、arraybuffer 分别读取对应类型。204 等成功空响应得到 undefined。成功状态下的非法 JSON 也会拒绝，并由 AbpHttpError 保留响应状态与原始错误，因此状态码不保证 DTO 可用。

## 查询参数与 API 选择

RestService 丢弃 undefined 和空字符串查询值。默认丢弃 null；启用 sendNullsAsQueryParam 后将其序列化为字符串 null。false 与 0 保留。数组成为重复查询参数，Date 在传输序列化时变成 ISO 字符串。

相对 URL 使用 EnvironmentService.getApiUrl(config.apiName)，缺失具名 API 回退默认地址。绝对 HTTP URL 不拼接根地址，但不会关闭拦截器。这套客户端用于可信 ABP 后端，外部服务可能需要独立传输与凭据策略。apiName 是远程服务键，不是包名。

## 单次请求控制

| RestConfig 字段 | 效果 |
| --- | --- |
| apiName | 选择配置的后端 |
| headers | 按同名头覆盖请求显式头 |
| signal | 提供或覆盖请求取消信号 |
| observe: response | 返回状态、响应头与正文 |
| skipHandleError | 不自动报告给全局错误处理 |
| skipAddingHeader | 跳过 RestService 的 AJAX 头与 Core 的租户、语言和时区头添加 |
| skipAuthorization | 跳过 OAuth bearer 头及 401 续期/重放 |

跳过框架头和跳过认证互相独立。OAuth 的认证拦截器也会添加 `X-Requested-With: XMLHttpRequest`，因此启用 OAuth 时，仅设置 skipAddingHeader 不会移除此头。skipAuthorization 会绕过该拦截器，包括 bearer 头和续期。防伪处理又属于独立拦截器。skipHandleError 只改变报告，不会把失败变成成功，也不移除认证。应采用最小且明确的覆盖。

## 读取状态与响应头

```ts
import { inject, RestService, type HttpResponse } from '@lsw-abpvue/core';

const rest = inject(RestService);
const readReport = () => rest.request<never, HttpResponse<{ total: number }>>({
  method: 'GET',
  url: '/api/app/report',
  params: { year: new Date().getUTCFullYear() },
}, { observe: 'response' });
```

这里结果是 `HttpResponse<{ total: number }>`，通过 .body.total、.status 和 .headers.get(...) 读取。observe 改变运行时结果，不会自动替调用方推导另一种泛型。下载文件使用 blob 响应及平台下载辅助，不按 JSON 解析。

## 拦截器与传输替换

```ts
import { HTTP_INTERCEPTORS, type HttpInterceptor } from '@lsw-abpvue/core';

const requestIdInterceptor: HttpInterceptor = (request, next) => next({
  ...request,
  headers: { 'X-Application-Client': 'BookStore', ...request.headers },
});
const provider = {
  provide: HTTP_INTERCEPTORS,
  multi: true as const,
  useValue: requestIdInterceptor,
};
```

在客户端首次发送请求前注册这个根提供者。HTTP_INTERCEPTORS 是多值 Token，注册顺序即请求进入顺序，响应反向返回。Core 贡献租户、语言、时区和防伪处理，OAuth 贡献认证。依赖在拦截器工厂中获取，不在异步回调恢复后注入。

更底层的 HttpClient 返回 HttpResponse，保留拦截器链，但不经过 RestService 的 API 解析、参数过滤和报告包装。HTTP_FETCH 是面向宿主、测试或服务端集成的原始传输 Token，替换时提供基于 Response 的传输契约，不等于替换整个框架身份与错误模型。

## 失败、取消与界面状态

失败以 AbpHttpError 拒绝，包含 status/statusText、方法、URL、响应头、解析后的 ABP 错误和原始失败/正文。状态 0 表示没有可用 HTTP 响应，例如网络、CORS 或取消，并不能证明服务端是否已经提交写入。

把取消信号传给代理或 RestService。信号已中止时 RestService 不进行全局报告，但 Promise 仍拒绝。通过最新结果和身份检查避免旧工作覆盖新状态，不要盲目重试结果未知的非幂等写入。见[请求生命周期](/zh/utilities/requests)与[错误处理](/zh/core/http-errors)。
