# @lsw-abpvue/permission-management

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
- c5c2c4e: Cancel obsolete permission requests when the provider, visibility or identity context
  changes. Prevent saving before a successful read, expose safe read and write failures,
  and discard late responses without closing a different provider's dialog.
- c5c2c4e: Use official backend localization resources throughout built-in interfaces. Remove
  frontend translation fallbacks and custom explanatory messages while preserving
  confirmation, recovery, authorization and uncertain-write protection.

  Use existing field labels and accessible relationships for controls without an
  official resource. Preserve backend error messages and keep technical diagnostics
  out of interface text. Keep the public localization customization API compatible.
- Updated dependencies [2e90269, e390bf9, c5c2c4e]
  - @lsw-abpvue/core@0.1.1
  - @lsw-abpvue/components@0.1.1
  - @lsw-abpvue/theme-shared@0.1.1
  - @lsw-abpvue/utils@0.1.1

## 0.1.0

### Minor Changes

- First stable release of the ABP Vue UI.
- Updated dependencies [a540a6a]
- Updated dependencies [a63ede6]
- Updated dependencies [8e63363]
- Updated dependencies [ffe8cd5]
- Updated dependencies [4547b17]
  - @lsw-abpvue/components@0.1.0
  - @lsw-abpvue/core@0.1.0
  - @lsw-abpvue/theme-shared@0.1.0
  - @lsw-abpvue/utils@0.1.0

## 0.0.1-alpha.5

### Patch Changes

- Updated dependencies [a63ede6]
  - @lsw-abpvue/components@0.0.1-alpha.5
  - @lsw-abpvue/core@0.0.1-alpha.5
  - @lsw-abpvue/theme-shared@0.0.1-alpha.5
  - @lsw-abpvue/utils@0.0.1-alpha.5

## 0.0.1-alpha.4

### Patch Changes

- @lsw-abpvue/components@0.0.1-alpha.4
- @lsw-abpvue/core@0.0.1-alpha.4
- @lsw-abpvue/theme-shared@0.0.1-alpha.4
- @lsw-abpvue/utils@0.0.1-alpha.4

## 0.0.1-alpha.3

### Patch Changes

- Updated dependencies [8e63363]
  - @lsw-abpvue/core@0.0.1-alpha.3
  - @lsw-abpvue/components@0.0.1-alpha.3
  - @lsw-abpvue/theme-shared@0.0.1-alpha.3
  - @lsw-abpvue/utils@0.0.1-alpha.3

## 0.0.1-alpha.2

### Patch Changes

- Updated dependencies [ffe8cd5]
  - @lsw-abpvue/core@0.0.1-alpha.2
  - @lsw-abpvue/components@0.0.1-alpha.2
  - @lsw-abpvue/theme-shared@0.0.1-alpha.2
  - @lsw-abpvue/utils@0.0.1-alpha.2

## 0.0.1-alpha.1

### Patch Changes

- Updated dependencies
  - @lsw-abpvue/components@0.0.1-alpha.1
  - @lsw-abpvue/core@0.0.1-alpha.1
  - @lsw-abpvue/theme-shared@0.0.1-alpha.1
  - @lsw-abpvue/utils@0.0.1-alpha.1

## 0.0.1-alpha.0

### Patch Changes

- First public alpha of the ABP Vue UI, including framework services, OAuth, extensible components, business modules, generation tools and documentation. Refresh the Bootstrap theme with consistent navigation, tables, forms, dialogs and account pages.
- Updated dependencies
  - @lsw-abpvue/components@0.0.1-alpha.0
  - @lsw-abpvue/core@0.0.1-alpha.0
  - @lsw-abpvue/theme-shared@0.0.1-alpha.0
  - @lsw-abpvue/utils@0.0.1-alpha.0
