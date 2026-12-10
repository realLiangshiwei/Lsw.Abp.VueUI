# Multi-tenancy

Multi-tenancy coordinates the selected tenant, environment addresses and authenticated identity. `MultiTenancyService` resolves tenant choices; session state remembers the selection; OAuth prevents reuse of a token issued for another tenant. Tenant selection is separate from tenant administration.

## Read the current tenancy context

```ts
import { useMultiTenancy } from '@lsw-abpvue/core';

const tenancy = useMultiTenancy();
const enabled = tenancy.isEnabled;
const selected = tenancy.currentTenant;
const pinnedByDomain = tenancy.domainTenant;
const findByName = (name: string) => tenancy.setTenantByName(name);
```

`isEnabled` comes from effective application configuration. `currentTenant` is the session selection and may be null for host mode. `domainTenant` identifies a successful domain-based resolution that pins the session. These are computed references. Backend `currentTenant` in configuration confirms the context used for that response; inspect both layers when diagnosing transitions.

## Startup resolution order

1. Restore the session choice.
2. Resolve a tenancy name from the `{0}` template in `application.baseUrl` and the browser URL.
3. If there is no domain name, inspect the configured tenant query key, `__tenant` by default, as a tenant id.
4. If neither URL source selects a tenant, retain the stored session choice.
5. Initialize authentication and load configuration for the resolved context.

A domain lookup is by name; the query lookup is by id. A failed domain lookup raises TenantNotFoundError and stops that startup stage rather than silently falling back to host. An unavailable query/manual lookup can return null and must be handled as a lookup result, not a granted identity.

## Address templates and domain pinning

For `https://{0}.example.com`, a browser at `https://acme.example.com` resolves `acme`. Before the lookup, the resolver substitutes the name in API fields, application baseUrl, issuer and redirectUri so lookup itself can reach the right host. If no name is present, it removes the `{0}.` placeholder from those fields.

This does not provision DNS, HTTPS certificates, tenant records or registered callbacks. It does not rewrite every arbitrary URL, including all logout/custom fields. Configure those explicitly. A domain-pinned session should not offer a contradictory picker that claims to switch away while the URL still fixes a tenant.

## Manual selection and host mode

`setTenantByName` and `setTenantById` perform lookups, update the session selection and return a tenant or null. They do not themselves sign the user into the selected tenant or promise that all effective configuration has been loaded. For interactive login use the account tenant box, which coordinates lookup, token invalidation, refresh and navigation.

Host selection clears the tenant selection and uses a host identity/configuration. A custom picker must coordinate those steps deliberately. Do not change an arbitrary tenant id in the configuration snapshot as a shortcut.

## Headers, tokens and identity changes

Framework requests add the configured tenant key (normally `__tenant`) when applicable, unless framework header addition is skipped. This gives the backend tenant context; it does not authorize a user. A token signed for tenant A is not transformed by attaching tenant B's header.

The authentication integration invalidates a token from a different tenant and coordinates cross-tab session changes. Pages must also clear user/tenant-specific drafts and cancel stale queries. Preserve explicit lifecycle checks for custom workflows; setting a tenant does not automatically reauthorize every long-running business operation.

## Administration and effective values

Tenant Management/SaaS administer tenant records in host context. After switching the active tenant, refresh current user, tenant, policies and effective settings/features before opening tenant workflows. Account Pro provides supported membership and impersonation workflows.

## Related configuration

For a transition, compare the URL tenant, session selection and refreshed application configuration. [Configuration](/guide/configuration) explains address templates, [authentication](/guide/authentication) explains token transitions, and [troubleshooting](/guide/troubleshooting) covers failed lookups.
