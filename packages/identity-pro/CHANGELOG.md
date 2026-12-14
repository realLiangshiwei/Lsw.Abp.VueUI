# @lsw-abpvue/identity-pro

## 0.1.1

### Patch Changes

- c5c2c4e: Add Identity-facing Account Pro linked-account, delegation, Shared membership and invitation acceptance workflows, together with commercial user invitations, external-provider import and reusable user lookup dialogs.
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
- c5c2c4e: Add commercial role management, member migration and reassignment before deletion,
  claim type management, and user and role claim editing. Keep commercial DTOs throughout
  all five extension channels, preserve fresh concurrency and extension values, and
  recover explicitly from failed reads and uncertain writes.
- c5c2c4e: Add Excel and CSV user import with server templates, multipart uploads, result counts
  and failed record downloads. Preserve import results when refreshing the user list
  fails, and retry that read independently. Guard duplicate uploads, confirm retries
  after uncertain writes, and cancel obsolete requests when permission or context changes.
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
- c5c2c4e: Use official backend localization resources throughout built-in interfaces. Remove
  frontend translation fallbacks and custom explanatory messages while preserving
  confirmation, recovery, authorization and uncertain-write protection.

  Use existing field labels and accessible relationships for controls without an
  official resource. Preserve backend error messages and keep technical diagnostics
  out of interface text. Keep the public localization customization API compatible.
- Updated dependencies [2e90269, c5c2c4e, e390bf9, 9a0a9bb]
  - @lsw-abpvue/core@0.1.1
  - @lsw-abpvue/components@0.1.1
  - @lsw-abpvue/permission-management@0.1.1
  - @lsw-abpvue/audit-logging@0.1.1
  - @lsw-abpvue/account-pro@0.1.1
  - @lsw-abpvue/identity@0.1.1
  - @lsw-abpvue/theme-shared@0.1.1
  - @lsw-abpvue/setting-management@0.1.1
