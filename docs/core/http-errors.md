# HTTP errors and user feedback

Transport failure, business rejection, field validation and a successful operation require different feedback. Core reports a failed RestService request; theme-shared selects a handler; Basic Theme supplies the visible hosts. Keep one owner for each reported failure while preserving the caller's editing/query state.

## Error propagation and caller ownership

The request Promise rejects even when a global handler already displayed the error. A page catches rejection to preserve input, finish busy state or show a query-specific retry state; catching does not imply another toast is required. A successful save can notify and close, while a rejected save keeps the editor and server validation visible.

AbpHttpError contains the response status/headers, parsed ABP envelope and raw response/transport cause. Envelope fields include code, message, details, validationErrors and optional data. An ABP business envelope can be meaningful independently of its status; do not reduce all errors to a generic HTTP-number message.

## Default handler chain

| Priority | Handler | Responsibility |
| --- | --- | --- |
| 10 | AuthenticationErrorHandler | Remaining 401 with authentication installed |
| 20 | TenantResolveErrorHandler | Backend tenant-resolution error header |
| 30 | ValidationErrorHandler | 400 field errors when an active form is registered |
| 40 | AbpFormatErrorHandler | ABP envelope shown once in an error dialog |
| 50 | StatusCodeErrorHandler | Shared pages for 401/403/404/500 not claimed earlier |
| 99 | UnknownStatusCodeErrorHandler | Remaining statuses/transport failures |

Lower priority runs first and the first match owns the error. A validation response without a registered form falls through so it still receives visible feedback. OAuth renewal/replay happens in the HTTP chain before a remaining failure is reported here.

## Connect field validation

Register `useServerValidation(form)` with a form that implements the validation target contract. The form handler dispatches backend member errors to the active form; unmatched errors remain visible at form level. Nested editors need a clear active target rather than unrelated forms racing to consume one response.

Keep the draft on rejection and render validation messages using supported form APIs. Client validators improve feedback but do not remove backend validation. A custom request using `skipHandleError` also suppresses this automatic dispatch and must handle field errors intentionally.

## Add a focused handler

<<< ../examples/custom-error-handler.ts

This example registers a 429 handler at priority 35, before the generic ABP envelope. Add `rateLimitProvider` to root host providers before the chain initializes. The handler captures its services during construction; later callbacks use those references.

`canHandle` must describe the narrow condition you own. `handle` can return a Promise, but completion does not resume the chain. A catch-all predicate prevents later handlers from running. Root handler collections are resolved/cached; adding a child provider later does not rebuild the root chain.

## Handle an individual request locally

`skipHandleError: true` keeps the failure away from automatic reporting. It does not change rejection, token attachment or 401 renewal policy. A caller may map an expected error into its own localized field/query state, or explicitly hand the same error to `HttpErrorHandlerService.handle(error)` after checking that the request still belongs to the active context.

Do not both render the same business envelope inline/as a toast and pass it to the error-dialog chain. Automatically reported requests must not be reported again in catch. For expected authentication failures, coordinate the auth-error-filter and request-reporting policies as distinct concerns.

## Error pages, recovery and uncertain writes

`ErrorPageService.show({ status, title, details, showHome })` sets shared page state and `clear()` removes it. Basic Theme renders that state; a custom layout must include equivalent feedback. A query-specific retry can keep its existing data and retry the read without turning every failure into a whole-page error.

Network loss or cancellation does not prove a write failed before commit. Preserve the draft/result context and inspect the server before offering an unsafe retry. Distinguish retrying a failed read from repeating an already successful save. Cancellation and stale-session failures must not display feedback in a newer user's screen.

## Related request behavior

Choose one owner for visible feedback: the global handler, a registered form or an explicitly caller-owned request. [HTTP](/core/http) documents request reporting flags; [troubleshooting](/guide/troubleshooting) covers failed requests.
