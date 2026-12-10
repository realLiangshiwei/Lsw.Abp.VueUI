# HTTP requests

Use a generated proxy when the backend exposes a typed business service. Use `RestService` for an intentional custom request or an API that has no generated client. Both share the framework transport, interceptors, error reporting and request-wait tracking. This article defines those runtime semantics; [API proxies](/guide/backend) explains generated clients.

## Resolve once and send explicitly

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

The catalogue endpoint belongs to the [backend examples](/development/example-backend); it is not a built-in framework endpoint. Capture the service during setup/factory execution, then call it from events. Injecting a service does not send a request.

`request<TBody, TResult>(request, config?)` returns `Promise<TResult>`. Generics describe the expected body/result and do not validate unknown JSON at runtime. Keep backend DTO semantics for optional/null fields and validate untrusted data at an appropriate application boundary.

## Request and response data

`HttpRequestConfig` accepts method, URL, query params, body, headers, responseType and signal. Plain objects/arrays become JSON with an appropriate Content-Type when not explicitly supplied. Other supported browser bodies, such as FormData, are passed through; let the browser choose a multipart boundary.

The default response type is JSON. `text`, `blob` and `arraybuffer` request the corresponding body shape. Empty successful bodies, including 204, resolve as undefined. A malformed JSON success response rejects with an AbpHttpError containing the response status and raw failure; status alone does not guarantee a usable DTO.

## Query parameters and API selection

RestService omits undefined and empty-string query values. It omits null unless `sendNullsAsQueryParam` is enabled, in which case null is serialized as the string `null`. False and zero remain meaningful values. Arrays become repeated query parameters and Date values become ISO strings at transport serialization.

Relative URLs use `EnvironmentService.getApiUrl(config.apiName)`; missing named APIs fall back to default. Absolute HTTP URLs bypass base concatenation but do not disable interceptors. Use this client with trusted ABP backends; external services may need a dedicated transport and credential policy. `apiName` is a runtime remote-service key, not a package name.

## Per-request controls

| RestConfig field | Effect |
| --- | --- |
| `apiName` | Select the configured backend |
| `headers` | Override explicit request headers with matching names |
| `signal` | Override/request cancellation signal |
| `observe: 'response'` | Return status, headers and body |
| `skipHandleError` | Suppress automatic global error reporting |
| `skipAddingHeader` | Skip RestService's AJAX addition and Core's tenant, language and timezone additions |
| `skipAuthorization` | Skip OAuth bearer attachment and 401 renewal/replay |

The two skip-header/authentication switches are independent. OAuth also adds `X-Requested-With: XMLHttpRequest` in its authentication interceptor, so `skipAddingHeader` alone does not remove that header when OAuth is active. `skipAuthorization` bypasses that interceptor, including bearer attachment and renewal. Anti-forgery handling is another separate interceptor. `skipHandleError` changes reporting only; it does not make the request succeed or remove authentication. Prefer the smallest intentional override.

## Inspect status and headers

```ts
import { inject, RestService, type HttpResponse } from '@lsw-abpvue/core';

const rest = inject(RestService);
const readReport = () => rest.request<never, HttpResponse<{ total: number }>>({
  method: 'GET',
  url: '/api/app/report',
  params: { year: new Date().getUTCFullYear() },
}, { observe: 'response' });
```

Here the result is `HttpResponse<{ total: number }>`, so read `.body.total`, `.status` and `.headers.get(...)`. `observe` changes the runtime result; it does not infer a different TypeScript generic automatically. For file downloads use a blob response and the platform download helper, not JSON parsing.

## Interceptors and transport replacement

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

Register this root provider before the client first sends a request. HTTP_INTERCEPTORS is a multi token: registration order is request order, and responses unwind in reverse. Core contributes tenant, language, timezone and anti-forgery handling; OAuth contributes authentication. Capture dependencies in an interceptor factory, not by injecting after its asynchronous callback resumes.

The lower-level HttpClient returns HttpResponse and skips RestService's API resolution/query filtering/reporting wrapper while retaining the interceptor chain. `HTTP_FETCH` is the raw transport token for a deliberate host/test/server integration. Replacing it means supplying the Response-based transport contract, not replacing the whole framework error/identity model.

## Failures, cancellation and safe UI state

Failures reject with AbpHttpError. It exposes status/statusText, method, URL, response headers, parsed ABP error envelope and raw failure/body. Status zero means no usable HTTP response was obtained, for example network, CORS or cancellation; it does not prove whether a write was committed by the server.

Pass cancellation signals through proxies and RestService. RestService suppresses global reporting for an aborted signal, while the Promise still rejects. Use latest-result and identity checks so obsolete work cannot overwrite newer state. Do not retry an uncertain non-idempotent write blindly. [Request lifecycle](/utilities/requests) and [error handling](/core/http-errors) describe those decisions.
