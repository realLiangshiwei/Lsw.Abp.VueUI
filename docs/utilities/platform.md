# Platform services

Platform services expose browser operations through injectable contracts for applications, tests and non-browser hosts. Each service defines its browser behavior and fallback.

## Access the platform deliberately

```ts
import { inject, StorageService, WindowService } from '@lsw-abpvue/core';

const storage = inject(StorageService);
const browser = inject(WindowService);
const rememberDensity = (density: 'compact' | 'comfortable') =>
  storage.setItem('my-app:catalogue-density', density);
const download = (contents: Blob) => browser.downloadBlob(contents, 'catalogue.csv');
```

Call this code during setup/factory execution. Keep application-owned storage keys namespaced; do not rewrite framework token/session keys. A browser native handle may be absent, so guard optional native access. Prefer a service method when it already owns the operation and cleanup.

| Service | Contract |
| --- | --- |
| WindowService | Optional nativeWindow, open and downloadBlob |
| DocumentService | Optional nativeDocument, title/direction/language, base URL |
| StorageService | String key/value operations, key enumeration, cross-tab notifications |
| CookieService | Browser-readable cookie get/set/remove |

Inject services through public core exports. Direct browser globals in shared code make non-browser behavior and test ownership harder to control.

## Window and document behavior

WindowService.nativeWindow and DocumentService.nativeDocument are undefined outside a browser. WindowService.open defaults to `_blank` with `noopener,noreferrer`. downloadBlob creates a temporary object URL and hidden link, starts a browser download, removes the link and schedules URL release. Without a browser both operations do nothing.

DocumentService sets title and the root element's dir/lang; its optional setLang method accommodates alternate implementations. getBaseUrl reads a base element's href attribute or returns `/`. It does not infer the deployment's API origin or OAuth issuer.

Title and localization integrations normally own document title, language and direction. Prefer their configuration over unrelated components repeatedly setting the same document attributes. See [title strategy](/core/title-strategy) and [localization](/concepts/localization).

## Storage and notifications

StorageService exposes getItem, setItem, removeItem, keys and onChange. Missing values return null. It probes localStorage availability at service creation; an unavailable browser store uses an instance-local in-memory map. That fallback does not survive a new service instance or reload.

onChange reports localStorage writes from another tab on the same origin and returns an unsubscribe function. It is not a same-tab state notification, and sessionStorage events are ignored. Its key/value can be null for a cleared store. In the memory fallback, listening is a no-op.

Use reactive service state for same-tab views and storage for persistence. If settings appear to disappear, check the origin, private/blocked storage, key namespace and actual service instance. Authentication token storage has its own contract; see [authentication](/guide/authentication).

## Cookie boundaries

CookieService.get returns a decoded string or undefined. set accepts expires, path, domain, secure and sameSite; path defaults to `/`. remove must use the path/domain that identifies the original cookie. Values and names are encoded for browser serialization.

This service uses document.cookie. It cannot read HttpOnly cookies, set server-only attributes, inspect another origin's cookies or implement a server request cookie jar. Outside a browser, reads return undefined and writes/removals do nothing.

Cookie accessibility and request credentials are different concerns. Changing a JavaScript cookie helper does not make a cross-origin backend accept credentials or bypass a server anti-forgery policy.

## Replacement, isolation and server hosts

Provide a replacement at the injector that owns its consumer. A root-default service keeps the platform dependencies it resolved at the root; see [DI resolution](/concepts/dependency-injection).

The generated host is a client SPA. A server host needs per-request environment, transport and identity ownership plus disposal. Platform-service fallbacks provide browser-safe operations, while routing, hydration and authentication require their own server integration.
