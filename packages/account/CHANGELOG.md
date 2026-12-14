# @lsw-abpvue/account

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
  - @lsw-abpvue/account-core@0.1.0
  - @lsw-abpvue/theme-shared@0.1.0
  - @lsw-abpvue/utils@0.1.0

## 0.0.1-alpha.5

### Patch Changes

- Updated dependencies [a63ede6]
  - @lsw-abpvue/components@0.0.1-alpha.5
  - @lsw-abpvue/account-core@0.0.1-alpha.5
  - @lsw-abpvue/core@0.0.1-alpha.5
  - @lsw-abpvue/theme-shared@0.0.1-alpha.5
  - @lsw-abpvue/utils@0.0.1-alpha.5

## 0.0.1-alpha.4

### Patch Changes

- @lsw-abpvue/account-core@0.0.1-alpha.4
- @lsw-abpvue/components@0.0.1-alpha.4
- @lsw-abpvue/core@0.0.1-alpha.4
- @lsw-abpvue/theme-shared@0.0.1-alpha.4
- @lsw-abpvue/utils@0.0.1-alpha.4

## 0.0.1-alpha.3

### Patch Changes

- Updated dependencies [8e63363]
  - @lsw-abpvue/core@0.0.1-alpha.3
  - @lsw-abpvue/account-core@0.0.1-alpha.3
  - @lsw-abpvue/components@0.0.1-alpha.3
  - @lsw-abpvue/theme-shared@0.0.1-alpha.3
  - @lsw-abpvue/utils@0.0.1-alpha.3

## 0.0.1-alpha.2

### Patch Changes

- Updated dependencies [ffe8cd5]
  - @lsw-abpvue/core@0.0.1-alpha.2
  - @lsw-abpvue/account-core@0.0.1-alpha.2
  - @lsw-abpvue/components@0.0.1-alpha.2
  - @lsw-abpvue/theme-shared@0.0.1-alpha.2
  - @lsw-abpvue/utils@0.0.1-alpha.2

## 0.0.1-alpha.1

### Patch Changes

- Updated dependencies
  - @lsw-abpvue/components@0.0.1-alpha.1
  - @lsw-abpvue/core@0.0.1-alpha.1
  - @lsw-abpvue/account-core@0.0.1-alpha.1
  - @lsw-abpvue/theme-shared@0.0.1-alpha.1
  - @lsw-abpvue/utils@0.0.1-alpha.1

## 0.0.1-alpha.0

### Patch Changes

- First public alpha of the ABP Vue UI, including framework services, OAuth, extensible components, business modules, generation tools and documentation. Refresh the Bootstrap theme with consistent navigation, tables, forms, dialogs and account pages.
- Updated dependencies
  - @lsw-abpvue/account-core@0.0.1-alpha.0
  - @lsw-abpvue/components@0.0.1-alpha.0
  - @lsw-abpvue/core@0.0.1-alpha.0
  - @lsw-abpvue/theme-shared@0.0.1-alpha.0
  - @lsw-abpvue/utils@0.0.1-alpha.0
