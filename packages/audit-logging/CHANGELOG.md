# @lsw-abpvue/audit-logging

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
- 9a0a9bb: Load public audit components on demand while preserving their props, events and route replacement contracts. Measure the initial entry separately from the complete module and lazy settings payload.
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
  - @lsw-abpvue/setting-management@0.1.1
