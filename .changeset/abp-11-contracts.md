---
'@lsw-abpvue/cli': patch
'@lsw-abpvue/core': patch
'@lsw-abpvue/components': patch
'@lsw-abpvue/permission-management': patch
'@lsw-abpvue/tenant-management': patch
'@lsw-abpvue/theme-basic': patch
'@lsw-abpvue/chat': patch
'@lsw-abpvue/cms-kit-pro': patch
'@lsw-abpvue/audit-logging': patch
---

Update the open source proxies for ABP 11.0.1. Tenant connection strings now travel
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
