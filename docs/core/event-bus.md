# Application event bus

EventBusService publishes facts about completed application changes to independent consumers. A catalogue update can notify a dashboard without owning that dashboard's implementation. Events are application-local notifications with typed payloads; they are not durable messages or workflow completion promises.

## When to use an event

| Relationship | Prefer |
| --- | --- |
| Parent and child exchange values | Props, emits and v-model |
| A page refreshes its own query | An explicit local method |
| Readers need the current value | Service state and computed refs |
| Independent modules react to a completed change | EventBusService |
| Caller needs a result or ordered completion | An awaited method |
| Language/HTTP/session already exposes a notification | Its existing listener contract |

Do not turn login, token refresh or configuration initialization into fire-and-forget event workflows. Those callers need ordering and observable failure. Preserve existing notifications such as onLanguageChange instead of inventing a parallel event for the same contract.

## Define and share one token

<<< ../examples/foundation-events.ts

The exported token identifies the event; its description is only diagnostic. Calling `defineEvent` again with the same description creates a different Symbol and will not reach the original listeners. Publishers and subscribers must import the same token from its owning module's lightweight entry, such as `/config`.

The shared composable belongs in setup. It subscribes with component-owned cleanup and filters the tenant context before calling refresh. A mutation caller should publish through the returned callback only after the backend confirms success and the original context remains current. This helper is a small notification example; the consumer still owns its first query, permissions and query cancellation.

Payloads should carry the identifiers, reason and identity context necessary for a consumer to decide whether to refresh. Avoid credentials or whole mutable DTOs. TypeScript checks payload shape at compile time; it does not validate external data at runtime.

## Delivery and ordering semantics

`on(event, handler)` returns an unsubscribe function. `emit(event, payload)` returns void and invokes current listeners in registration order. Each emit uses a listener snapshot: listeners added during delivery wait until a later emit, and a listener removed before its turn is skipped. Nested emits are synchronous calls.

An asynchronous handler starts when invoked, but emit does not await its Promise or aggregate results. Completion order therefore need not match invocation order. Use explicit awaited methods when later steps require completion.

There is no replay, retained latest value, persistence, cross-tab broadcast, server transport or delivery acknowledgment. A consumer must load its initial state on mount and then treat events as refresh hints. Publishing a queued task is not evidence that the underlying business change finished.

## Scope and listener cleanup

The default EventBusService is root-owned. Consumers using that root share one bus; separate application roots are isolated. If a host deliberately provides a local bus implementation, consumers must resolve that same instance to communicate. A token's diagnostic name does not bridge injector instances.

Components collect subscriptions with useSubscriptions. Services register them with onServiceDestroy:

```ts
import { EventBusService, inject, onServiceDestroy } from '@lsw-abpvue/core';
import { DOCUMENTATION_BOOK_CHANGED } from './foundation-events';

const events = inject(EventBusService);
const unsubscribe = events.on(DOCUMENTATION_BOOK_CHANGED, payload => {
  console.info('Book changed:', payload.id);
});
onServiceDestroy(unsubscribe);
```

The second example belongs in a service factory, with its imported event file adjusted to the module's real public entry. Destroying the bus clears listeners and ignores later on/emit calls. Destroying one subscriber should unsubscribe that listener without destroying the shared root bus.

## Listener failures and reporting

A thrown listener error or rejected listener Promise is wrapped in EventHandlerError with eventDescription and cause. It is passed to EVENT_BUS_ERROR_HANDLER; one listener's failure does not stop the remaining listeners. The default reporter uses console.error.

Register a root reporter when the host needs application telemetry:

```ts
import { EVENT_BUS_ERROR_HANDLER, type EventHandlerError, type Provider } from '@lsw-abpvue/core';

export const eventErrorProvider: Provider = {
  provide: EVENT_BUS_ERROR_HANDLER,
  useValue: (error: EventHandlerError) => {
    console.error(error.eventDescription, error.cause);
  },
};
```

Add eventErrorProvider before the root bus first resolves. A reporter may return a Promise. Reporter failures are caught and written to the console with the original event error. Reporting does not make a business mutation fail after it already succeeded; show query failure feedback in the consumer that owns that query.

## Refresh consumers safely

Before reacting, compare the event's user/tenant context with the current context and recheck the relevant policy. Context can change while a write or query is in flight. Avoid publishing from a generated proxy or a generic HTTP interceptor: that layer cannot know that every business step has completed or which context should own the notification.

Coalesce bursts when several changes require the same refresh. If a change arrives during a query, schedule a follow-up read or supersede the old read rather than letting a stale response become final. Combine [request lifecycle](/utilities/requests) tools with the consumer's actual state model.

If delivery appears missing, inspect token identity, the resolved bus instance, subscription lifetime and whether the event was emitted before subscription. If duplicate reads appear, inspect repeated subscriptions and whether direct parent/child calls would express the relationship more clearly.
