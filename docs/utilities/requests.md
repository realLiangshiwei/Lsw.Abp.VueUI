# Request lifecycle

A page can disappear or change filters while a request is still running. Request lifecycle utilities make ownership and supersession explicit: cancellation asks work to stop, latest-result handling prevents obsolete data from winning, debounce delays invocation, and subscriptions own listener cleanup. These are separate mechanisms.

## Choose the smallest coordination mechanism

| Need | Tool | Important boundary |
| --- | --- | --- |
| A new query replaces an older one | useLatest | Pass its signal into transport; ignore undefined results |
| Wait until typing pauses | useDebounceFn | Delays invocation, not an already running request |
| Release several listeners with a component | useSubscriptions | Collect returned unsubscribe functions |
| Stop a request on page disposal | AbortController or useLatest.cancel | Register disposal explicitly |
| Query a paged/sorted table | useListService | Its list-query coordination is already built in |

Resolve injected services during synchronous setup/factory execution, then capture them in callbacks. These helpers do not make an asynchronous callback an injection context. See [DI](/concepts/dependency-injection) and [HTTP](/core/http).

## Latest-result semantics

`useLatest<T>()` returns `run(fn)` and `cancel()`. Starting run aborts the previous controller and gives the new function its own AbortSignal. The current result resolves as T; an aborted/superseded run resolves as undefined, including when its underlying operation rejects. A failure of the current run still rejects.

Always test the result against undefined before assigning it. Do not clear good data merely because an obsolete operation finished. Pass the supplied signal to the proxy/RestService so the transport can cooperate; even if a transport ignores it, the returned obsolete result is suppressed.

The helper does not register Vue disposal automatically. Call cancel from the owning component's scope cleanup or a service's `onServiceDestroy`. Cancellation does not roll back a backend write and cannot prove that the server did not receive it. Use this pattern for replaceable reads, not as a transaction mechanism.

## Compose debounce and cancellation

<<< ../examples/foundation-requests.ts

Call this from setup and bind filter/items/error. Install [the catalogue backend](/development/example-backend) and grant AbpIdentity.Users. The example reads the first ten matches.

A filter change cancels the active read immediately, then schedules the next search after 250 ms. User, tenant or access changes cancel pending timer/read work, clear old state and reload when authorized. The revision check also protects publication after an awaited result.

skipHandleError is set because the composable displays its local error. useDebounceFn returns a void callable with cancel, and its timer is cleaned up with the Vue scope.

## Own listener disposal

`useSubscriptions()` returns add(...unsubscribes) and clear(). Add the functions returned by framework APIs such as `LocalizationService.onLanguageChange`, session listeners or `EventBusService.on`. Clear runs the collected functions and forgets them; Vue scope disposal calls it automatically.

For a DI-owned service, register subscriptions with `onServiceDestroy`, or explicitly connect the collection's clear method to that hook. A service factory does not automatically have the same Vue scope as the component that happened to request it. Manually created injectors also need their owner to call destroy.

Do not collect subscriptions indefinitely in a root service when they capture transient components. An early clear is useful when replacing a context without destroying the current screen.
