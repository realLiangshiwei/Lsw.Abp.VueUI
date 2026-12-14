# @lsw-abpvue/cli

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
- c5c2c4e: Preserve nullable method parameters in generated service signatures independently of
  whether the argument is optional. Role and organization member migration can pass
  null to remove assignments without inventing an empty identifier.

  Keep opaque extra-property query parameters named, matching ABP Angular 10.7, while
  continuing to expand actual CLR dictionary parameters.
- 9a0a9bb: Follow the official ABP CLI's OSS/PRO selection and wire the matching Vue modules from backend references. Include commercial routes, account settings, entity history and cookie consent in the shared application template, with compatible dependency and source-release handling.
- e390bf9: Generate Core framework services and DTOs from API metadata, preserving complete
  configuration state and encoding tenant lookup paths. Support a local Core import
  when generating framework proxies and retain that option during refresh.

  Derive Identity Pro and CLI extension types from generated DTOs. Call account
  settings and picture proxies directly without forwarding services.

  Refresh tenant path encoding, multipart user import types, and audit export byte collections from the original backend metadata.
- c5c2c4e: Add Identity Pro Excel and CSV exports that preserve the applied user filters and
  sorting across all matching records. Add administrative search by user ID, username
  or email, opening fresh read-only details with permission checks, retry and cancellation.

  Add `WindowService.downloadBlob` for browser downloads with object URL cleanup and
  server-safe behavior. Encode generated service path parameters once with
  `encodeURIComponent(String(value))` to preserve reserved characters as one path segment.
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
- Updated dependencies [2e90269, e390bf9, c5c2c4e]
  - @lsw-abpvue/core@0.1.1

## 0.1.0

### Minor Changes

- 86747fc: Generate solutions with sibling aspnet-core and vue directories, matching ABP's Angular layout. Support this layout when adding Vue to an existing solution and diagnosing it, including custom output paths, previews and failure cleanup.
- a540a6a: Add automatic imports for common Vue and ABP APIs in application templates and generated pages, with initial TypeScript declarations. Generate application proxies by default and omit internal template changelogs from new projects.

  Fix repeated form option requests, released source package resolution, language persistence, localized page titles, form layout attributes, and modal title accessibility.

- 8e63363: Prebundle installed application entry points before automatic imports discover them, while preserving one dependency injection instance for released package sources.
- 86747fc: Generate application CRUD pages with explicit table columns, form controls and CRUD methods instead of module extension registration and record editors. Put templates before scripts, simplify the optional Books example, and preserve existing legacy extension files during regeneration.
- a63ede6: Use dropdowns for multiple application row actions and buttons for a single action. Show localized pagination summaries and align page links with the page size selector.
- 5052859: Resolve generated service and page imports relative to custom page, proxy and route output directories.
- ffe8cd5: Synchronize the selected language with the backend culture cookie, including restored
  sessions and changes from another tab. Preserve backend action policies under the
  requested base permission when generating CRUD pages, including `.Edit` permissions.
- e556960: Preserve existing template and application routes when generating their pages, and reject conflicting route changes.
- 8e63363: Require complete verification before publishing, including tests, coverage, builds, and clean external consumer checks.
- Release the first stable version of the ABP Vue UI with framework services, OAuth, Bootstrap themes, extensible components, application modules and CLI tools. Include normalized Windows preview paths, list preference keys based on built-in component identifiers, and expanded English and Chinese documentation.
- Updated dependencies [a540a6a]
- Updated dependencies [8e63363]
- Updated dependencies [ffe8cd5]
- Updated dependencies [4547b17]
  - @lsw-abpvue/core@0.1.0

## 0.0.1-alpha.5

### Patch Changes

- a63ede6: Use dropdowns for multiple application row actions and buttons for a single action. Show localized pagination summaries and align page links with the page size selector.
- 5052859: Resolve generated service and page imports relative to custom page, proxy and route output directories.
  - @lsw-abpvue/core@0.0.1-alpha.5

## 0.0.1-alpha.4

### Patch Changes

- e556960: Preserve existing template and application routes when generating their pages, and reject conflicting route changes.
  - @lsw-abpvue/core@0.0.1-alpha.4

## 0.0.1-alpha.3

### Patch Changes

- 86747fc: Generate solutions with sibling aspnet-core and vue directories, matching ABP's Angular layout. Support this layout when adding Vue to an existing solution and diagnosing it, including custom output paths, previews and failure cleanup.
- 8e63363: Prebundle installed application entry points before automatic imports discover them, while preserving one dependency injection instance for released package sources.
- 86747fc: Generate application CRUD pages with explicit table columns, form controls and CRUD methods instead of module extension registration and record editors. Put templates before scripts, simplify the optional Books example, and preserve existing legacy extension files during regeneration.
- 8e63363: Require complete verification before publishing, including tests, coverage, builds, and clean external consumer checks.
- Updated dependencies [8e63363]
  - @lsw-abpvue/core@0.0.1-alpha.3

## 0.0.1-alpha.2

### Patch Changes

- ffe8cd5: Synchronize the selected language with the backend culture cookie, including restored
  sessions and changes from another tab. Preserve backend action policies under the
  requested base permission when generating CRUD pages, including `.Edit` permissions.
- Updated dependencies [ffe8cd5]
  - @lsw-abpvue/core@0.0.1-alpha.2

## 0.0.1-alpha.1

### Patch Changes

- Add automatic imports for common Vue and ABP APIs in application templates and generated pages, with initial TypeScript declarations. Generate application proxies by default and omit internal template changelogs from new projects.

  Fix repeated form option requests, released source package resolution, language persistence, localized page titles, form layout attributes, and modal title accessibility.

- Updated dependencies
  - @lsw-abpvue/core@0.0.1-alpha.1

## 0.0.1-alpha.0

### Patch Changes

- First public alpha of the ABP Vue UI, including framework services, OAuth, extensible components, business modules, generation tools and documentation. Refresh the Bootstrap theme with consistent navigation, tables, forms, dialogs and account pages.
