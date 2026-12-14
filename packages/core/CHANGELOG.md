# @lsw-abpvue/core

## 0.1.1

### Patch Changes

- 2e90269: Update the open source proxies for ABP 11.0.1. Tenant connection strings now travel
  in the JSON request body. Resource permissions respect the providers allowed by
  each definition. Password visibility controls keep a stable label when the backend
  supplies only one of the two actions.

  Update the application and library templates and runtime dependencies, including
  TanStack Table 9, Reka UI 2.12 and SignalR 11.

  Update Vue and Vite to patched versions. The CMS Kit Pro FAQ editor now uses
  Tiptap and DOMPurify 3. Existing applications should merge the new
  `CmsKitProUi:Editor*` translations into the backend localization resources.
  FAQ answers are still stored as HTML.

  Preserve component types for ESM consumers of the audit logging package.
  The CLI requires Node 20.12 or later. Generated apps use Vite's built-in
  TypeScript path resolution.
- e390bf9: Complete the Angular 10.7 Account Public pages, profile and security extensions,
  personal sessions, and separate administrator settings and idle-session entries.
  Keep Code + PKCE as the default and support local MFA, recovery and password-change
  challenges when password authentication is selected.

  Reread uncertain settings and confirmation operations, and preserve the tenant
  that issued a mail token.
  Allow profile-picture API models to represent Base64 byte collections and send the
  verified multipart picture type through the generated service.

  Carry runtime peers and authoring type dependencies into applications that release
  package source, without replacing the application's existing dependency versions.

  Add qrcode 1.5.4 as an external MIT peer for authenticator QR encoding.
- e390bf9: Generate Core framework services and DTOs from API metadata, preserving complete
  configuration state and encoding tenant lookup paths. Support a local Core import
  when generating framework proxies and retain that option during refresh.

  Derive Identity Pro and CLI extension types from generated DTOs. Call account
  settings and picture proxies directly without forwarding services.

  Refresh tenant path encoding, multipart user import types, and audit export byte collections from the original backend metadata.
- c5c2c4e: Add organization units, security logs, user sessions, identity settings, invitation
  and external-user workflows to Identity Pro, with optional entity history and
  Identity-facing Account Pro integrations.

  Introduce verified custom authentication grants that synchronize OIDC users,
  tokens, tenant configuration and permissions, retire superseded session work,
  and protect cross-document synchronization and HTTP retries across identity changes.
  Clear the previous identity even when anonymous configuration is unavailable.

  Preserve unrelated settings and current external-provider secrets, require fresh
  reads after uncertain writes, and refresh effective permissions after changes to
  the current operator's assignments. All packages use existing MIT workspace peers;
  no additional third-party runtime dependency is introduced.
- c5c2c4e: Add Identity Pro Excel and CSV exports that preserve the applied user filters and
  sorting across all matching records. Add administrative search by user ID, username
  or email, opening fresh read-only details with permission checks, retry and cancellation.

  Add `WindowService.downloadBlob` for browser downloads with object URL cleanup and
  server-safe behavior. Encode generated service path parameters once with
  `encodeURIComponent(String(value))` to preserve reserved characters as one path segment.
- c5c2c4e: Retire obsolete editor operations and pending delete confirmations when identity or
  tenant context changes. Keep uncertain create retries tied to the inspected draft
  and prevent late responses from closing or unlocking a newer form.
  Requests explicitly aborted by their owner still reject without reporting obsolete
  transport or validation failures to the current page.

  Associate every confirmation with the theme's actual dialog title, including
  message-only confirmations, using the shared accessible title context.
  Keep page errors in an accessible modal layer above an active editor, preserve its
  draft and return focus to an available control after dismissal.
  Place breadcrumb separators and spacing in the document's inline direction for
  both left-to-right and right-to-left cultures.
- c5c2c4e: Use official backend localization resources throughout built-in interfaces. Remove
  frontend translation fallbacks and custom explanatory messages while preserving
  confirmation, recovery, authorization and uncertain-write protection.

  Use existing field labels and accessible relationships for controls without an
  official resource. Preserve backend error messages and keep technical diagnostics
  out of interface text. Keep the public localization customization API compatible.
- @lsw-abpvue/utils@0.1.1

## 0.1.0

### Minor Changes

- Use built-in component identifiers as list preference keys.
- First stable release of the ABP Vue UI.
- a540a6a: Add automatic imports for common Vue and ABP APIs in application templates and generated pages, with initial TypeScript declarations. Generate application proxies by default and omit internal template changelogs from new projects.

  Fix repeated form option requests, released source package resolution, language persistence, localized page titles, form layout attributes, and modal title accessibility.

- 8e63363: Keep the HTML language synchronized with the selected culture when restoring a session,
  changing languages or receiving a session update from another tab. Add an optional
  DocumentService language setter that remains safe without a browser and compatible
  with existing platform replacements.
- ffe8cd5: Synchronize the selected language with the backend culture cookie, including restored
  sessions and changes from another tab. Preserve backend action policies under the
  requested base permission when generating CRUD pages, including `.Edit` permissions.
- Updated dependencies [4547b17]
  - @lsw-abpvue/utils@0.1.0

## 0.0.1-alpha.5

### Patch Changes

- @lsw-abpvue/utils@0.0.1-alpha.5

## 0.0.1-alpha.4

### Patch Changes

- @lsw-abpvue/utils@0.0.1-alpha.4

## 0.0.1-alpha.3

### Patch Changes

- 8e63363: Keep the HTML language synchronized with the selected culture when restoring a session,
  changing languages or receiving a session update from another tab. Add an optional
  DocumentService language setter that remains safe without a browser and compatible
  with existing platform replacements.
  - @lsw-abpvue/utils@0.0.1-alpha.3

## 0.0.1-alpha.2

### Patch Changes

- ffe8cd5: Synchronize the selected language with the backend culture cookie, including restored
  sessions and changes from another tab. Preserve backend action policies under the
  requested base permission when generating CRUD pages, including `.Edit` permissions.
  - @lsw-abpvue/utils@0.0.1-alpha.2

## 0.0.1-alpha.1

### Patch Changes

- Add automatic imports for common Vue and ABP APIs in application templates and generated pages, with initial TypeScript declarations. Generate application proxies by default and omit internal template changelogs from new projects.

  Fix repeated form option requests, released source package resolution, language persistence, localized page titles, form layout attributes, and modal title accessibility.
  - @lsw-abpvue/utils@0.0.1-alpha.1

## 0.0.1-alpha.0

### Patch Changes

- First public alpha of the ABP Vue UI, including framework services, OAuth, extensible components, business modules, generation tools and documentation. Refresh the Bootstrap theme with consistent navigation, tables, forms, dialogs and account pages.
- Updated dependencies
  - @lsw-abpvue/utils@0.0.1-alpha.0
