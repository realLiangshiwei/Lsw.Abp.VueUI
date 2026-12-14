# @lsw-abpvue/oauth

## 0.1.1

### Patch Changes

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
- Updated dependencies [2e90269, e390bf9, c5c2c4e]
  - @lsw-abpvue/core@0.1.1
  - @lsw-abpvue/utils@0.1.1

## 0.1.0

### Minor Changes

- First stable release of the ABP Vue UI.
- Updated dependencies [a540a6a]
- Updated dependencies [8e63363]
- Updated dependencies [ffe8cd5]
- Updated dependencies [4547b17]
  - @lsw-abpvue/core@0.1.0
  - @lsw-abpvue/utils@0.1.0

## 0.0.1-alpha.5

### Patch Changes

- @lsw-abpvue/core@0.0.1-alpha.5
- @lsw-abpvue/utils@0.0.1-alpha.5

## 0.0.1-alpha.4

### Patch Changes

- @lsw-abpvue/core@0.0.1-alpha.4
- @lsw-abpvue/utils@0.0.1-alpha.4

## 0.0.1-alpha.3

### Patch Changes

- Updated dependencies [8e63363]
  - @lsw-abpvue/core@0.0.1-alpha.3
  - @lsw-abpvue/utils@0.0.1-alpha.3

## 0.0.1-alpha.2

### Patch Changes

- Updated dependencies [ffe8cd5]
  - @lsw-abpvue/core@0.0.1-alpha.2
  - @lsw-abpvue/utils@0.0.1-alpha.2

## 0.0.1-alpha.1

### Patch Changes

- Updated dependencies
  - @lsw-abpvue/core@0.0.1-alpha.1
  - @lsw-abpvue/utils@0.0.1-alpha.1

## 0.0.1-alpha.0

### Patch Changes

- First public alpha of the ABP Vue UI, including framework services, OAuth, extensible components, business modules, generation tools and documentation. Refresh the Bootstrap theme with consistent navigation, tables, forms, dialogs and account pages.
- Updated dependencies
  - @lsw-abpvue/core@0.0.1-alpha.0
  - @lsw-abpvue/utils@0.0.1-alpha.0
