# @lsw-abpvue/account-pro

## 0.1.1

### Patch Changes

- c5c2c4e: Add Identity-facing Account Pro linked-account, delegation, Shared membership and invitation acceptance workflows, together with commercial user invitations, external-provider import and reusable user lookup dialogs.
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
- c5c2c4e: Use official backend localization resources throughout built-in interfaces. Remove
  frontend translation fallbacks and custom explanatory messages while preserving
  confirmation, recovery, authorization and uncertain-write protection.

  Use existing field labels and accessible relationships for controls without an
  official resource. Preserve backend error messages and keep technical diagnostics
  out of interface text. Keep the public localization customization API compatible.
- Updated dependencies [2e90269, e390bf9, c5c2c4e]
  - @lsw-abpvue/core@0.1.1
  - @lsw-abpvue/components@0.1.1
  - @lsw-abpvue/account-core@0.1.1
  - @lsw-abpvue/account@0.1.1
  - @lsw-abpvue/theme-shared@0.1.1
  - @lsw-abpvue/setting-management@0.1.1
