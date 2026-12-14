# @lsw-abpvue/cms-kit-pro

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
- Updated dependencies [2e90269, e390bf9, c5c2c4e]
  - @lsw-abpvue/core@0.1.1
  - @lsw-abpvue/components@0.1.1
  - @lsw-abpvue/theme-shared@0.1.1
  - @lsw-abpvue/setting-management@0.1.1
