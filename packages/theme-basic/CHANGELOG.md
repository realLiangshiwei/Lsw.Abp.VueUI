# @lsw-abpvue/theme-basic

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
- c5c2c4e: Add Identity Pro user creation, editing and security operations for ABP 10.7.0,
  with independent typed contributors, commercial proxies, role and organization
  assignment, protected field serialization and Shared tenant/two-factor guards.
  Preserve the existing Identity component keys and base role behavior.

  Add a separately authorized user details dialog with 21 read-only information,
  organization and audit values, fresh reads, missing-audit-user handling and retry.
  Add 16 advanced filters alongside free-text search, dedicated role/OU lookups,
  three-state flags, creation/modification ranges, explicit draft application and
  filter preservation across sorting, paging and CRUD refreshes.

  Allow record dialogs to include assignment changes in their unsaved-change state,
  and add theme styling for the organization checklist. Restore select placeholders
  for unset and cleared values while preserving false and zero selections. Preserve readonly array
  request types when generating service proxies.
- bfbd15b: Keep the pagination controls inside narrow containers. Page numbers stay on one line
  per button, and the page size selector wraps when space is limited.
- c5c2c4e: Use official backend localization resources throughout built-in interfaces. Remove
  frontend translation fallbacks and custom explanatory messages while preserving
  confirmation, recovery, authorization and uncertain-write protection.

  Use existing field labels and accessible relationships for controls without an
  official resource. Preserve backend error messages and keep technical diagnostics
  out of interface text. Keep the public localization customization API compatible.
- c5c2c4e: Expose an invalid select's state to assistive technology and clear it when the selection is corrected.
- Updated dependencies [2e90269, e390bf9, c5c2c4e]
  - @lsw-abpvue/core@0.1.1
  - @lsw-abpvue/account-core@0.1.1
  - @lsw-abpvue/theme-shared@0.1.1
  - @lsw-abpvue/utils@0.1.1

## 0.1.0

### Minor Changes

- First stable release of the ABP Vue UI.
- a540a6a: Add automatic imports for common Vue and ABP APIs in application templates and generated pages, with initial TypeScript declarations. Generate application proxies by default and omit internal template changelogs from new projects.

  Fix repeated form option requests, released source package resolution, language persistence, localized page titles, form layout attributes, and modal title accessibility.

- a63ede6: Use dropdowns for multiple application row actions and buttons for a single action. Show localized pagination summaries and align page links with the page size selector.
- Updated dependencies [a540a6a]
- Updated dependencies [8e63363]
- Updated dependencies [ffe8cd5]
- Updated dependencies [4547b17]
  - @lsw-abpvue/core@0.1.0
  - @lsw-abpvue/account-core@0.1.0
  - @lsw-abpvue/theme-shared@0.1.0
  - @lsw-abpvue/utils@0.1.0

## 0.0.1-alpha.5

### Patch Changes

- a63ede6: Use dropdowns for multiple application row actions and buttons for a single action. Show localized pagination summaries and align page links with the page size selector.
  - @lsw-abpvue/account-core@0.0.1-alpha.5
  - @lsw-abpvue/core@0.0.1-alpha.5
  - @lsw-abpvue/theme-shared@0.0.1-alpha.5
  - @lsw-abpvue/utils@0.0.1-alpha.5

## 0.0.1-alpha.4

### Patch Changes

- @lsw-abpvue/account-core@0.0.1-alpha.4
- @lsw-abpvue/core@0.0.1-alpha.4
- @lsw-abpvue/theme-shared@0.0.1-alpha.4
- @lsw-abpvue/utils@0.0.1-alpha.4

## 0.0.1-alpha.3

### Patch Changes

- Updated dependencies [8e63363]
  - @lsw-abpvue/core@0.0.1-alpha.3
  - @lsw-abpvue/account-core@0.0.1-alpha.3
  - @lsw-abpvue/theme-shared@0.0.1-alpha.3
  - @lsw-abpvue/utils@0.0.1-alpha.3

## 0.0.1-alpha.2

### Patch Changes

- Updated dependencies [ffe8cd5]
  - @lsw-abpvue/core@0.0.1-alpha.2
  - @lsw-abpvue/account-core@0.0.1-alpha.2
  - @lsw-abpvue/theme-shared@0.0.1-alpha.2
  - @lsw-abpvue/utils@0.0.1-alpha.2

## 0.0.1-alpha.1

### Patch Changes

- Add automatic imports for common Vue and ABP APIs in application templates and generated pages, with initial TypeScript declarations. Generate application proxies by default and omit internal template changelogs from new projects.

  Fix repeated form option requests, released source package resolution, language persistence, localized page titles, form layout attributes, and modal title accessibility.

- Updated dependencies
  - @lsw-abpvue/core@0.0.1-alpha.1
  - @lsw-abpvue/account-core@0.0.1-alpha.1
  - @lsw-abpvue/theme-shared@0.0.1-alpha.1
  - @lsw-abpvue/utils@0.0.1-alpha.1

## 0.0.1-alpha.0

### Patch Changes

- First public alpha of the ABP Vue UI, including framework services, OAuth, extensible components, business modules, generation tools and documentation. Refresh the Bootstrap theme with consistent navigation, tables, forms, dialogs and account pages.
- Updated dependencies
  - @lsw-abpvue/account-core@0.0.1-alpha.0
  - @lsw-abpvue/core@0.0.1-alpha.0
  - @lsw-abpvue/theme-shared@0.0.1-alpha.0
  - @lsw-abpvue/utils@0.0.1-alpha.0
