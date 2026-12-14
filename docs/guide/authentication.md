# Authentication

Authentication establishes who the visitor is; authorization decides what that visitor may do. Core exposes the `AuthService` contract, and `@lsw-abpvue/oauth` supplies the implementation through `provideAbpOAuth()`. Generated applications already register it.

The browser application uses the authorization code flow with PKCE by default. Choosing the Account Pro UI leaves the configured grant flow unchanged.

## The default code flow

With `oAuthConfig.responseType: 'code'`, `navigateToLogin` redirects the browser to the authorization server. That server handles credentials, registration and recovery, then returns an authorization code to the registered SPA callback. The client validates the callback, exchanges the code with PKCE, and refreshes the ABP application configuration before using the authenticated identity.

The Vue application does not collect the password in this flow. The authorization server's session and the SPA's token state are different: ending only the latter does not necessarily end the former. Preserve the generated callback/bootstrap handling rather than implementing a second callback page independently.

## Configure the client and addresses

The following is the `oAuthConfig` portion of the [runtime environment](/guide/configuration):

```json
{
  "issuer": "https://auth.example.com",
  "clientId": "BookStore_App",
  "responseType": "code",
  "scope": "offline_access BookStore",
  "redirectUri": "https://app.example.com",
  "postLogoutRedirectUri": "https://app.example.com",
  "silentRefreshRedirectUri": "https://app.example.com/silent-renew.html"
}
```

`issuer` is the browser-reachable identity server, which can differ from `apis.default.url`. Use the backend's seeded public SPA client id and permitted scopes. Callback and logout addresses must exactly match registration, including scheme, hostname, port and base path. A browser bundle must not contain a confidential client secret. `offline_access` requests refresh-token capability; it does not enable an unsupported backend grant.

The CLI configures application URLs/CORS and seed settings. Running DbMigrator applies changed seed configuration to the database. A development proxy can forward discovery/token traffic, but browser redirects still require a reachable issuer.

## Use the authentication contract

```ts
import { AuthService, inject } from '@lsw-abpvue/core';

const auth = inject(AuthService);
const signedIn = auth.isAuthenticated;
const login = () => auth.navigateToLogin('/books');
const logout = () => auth.logout();
```

Resolve the service during setup; keep it for event handlers. `isAuthenticated` is computed state, not a Promise. `navigateToLogin(returnUrl?, queryParams?)` starts the active strategy, while `login(LoginParams)` submits credentials for the local strategy. `getAccessToken()` is available for integrations that explicitly need it; ordinary generated/RestService calls use the authentication interceptor, so they do not need token plumbing in every page.

Return users to a route owned by the application. Account Pro also verifies the tenant and origin. Use the module’s grant workflow and avoid storing token responses or constructing redirects yourself.

## Supported local credential mode

A non-code `responseType` selects the local strategy. The Account UI collects credentials and calls a backend that must explicitly support its password/custom grant requirements. This mode is a deliberate host/backend choice, not a fallback for broken PKCE configuration.

`LoginParams` contains username/password and optional remember-me, return URL, two-factor provider/code, recovery code and password-change challenge fields. A `TwoFactorRequiredError` carries the first-factor challenge rather than granting a session. The Account UI coordinates available delivery/verification methods according to backend capability. Custom forms must preserve challenge state and must not treat a challenge as a successful login. Use the module UI unless building that workflow is itself the requirement.

## Refreshing and replaying requests

The OAuth interceptor adds a bearer token unless `skipAuthorization` is set. With a refresh token, a 401 can trigger one renewal and one replay. Concurrent 401s share renewal for the same session revision. A logout, tenant change or newer session transition prevents the old response from committing into that session.

No refresh token, a claimed authentication-error filter, or a changed session makes renewal inappropriate. A 403 is an authorization failure and is not repaired by this 401 mechanism. Renewal failure normally clears the session, refreshes anonymous configuration and navigates to login. An expected 401 can use the authentication-error filter below. This controls renewal/session handling separately from global HTTP presentation.

## Profile navigation and logout

OAuth's `NAVIGATE_TO_MANAGE_PROFILE` default opens `{issuer}/Account/Manage` with a return URL. Registering the Account config after OAuth overrides this behavior with its local profile route; the generated module selection makes that choice deliberately.

Code-mode logout uses the authorization server's end-session flow and `postLogoutRedirectUri`. Local-mode logout clears the local session, attempts refresh/access-token revocation, refreshes anonymous configuration and returns to `/`; a revocation failure does not restore the local login. Public logout also clears the current identity and current user's saved list preferences. Do not replace logout with deleting one browser storage key: it skips synchronization and, in code mode, server-session termination.

## Expected authentication failures

AuthErrorFilterService stores rules by id. add replaces a rule with that id; get, patch and remove manage it. run returns true when an executable rule claims the failure. A claimed error stays rejected to the caller, but does not trigger this interceptor's renewal or failed-renewal session clearing.

```ts
import {
  AuthErrorFilterService,
  inject,
  onServiceDestroy,
  provideAppInitializer,
} from '@lsw-abpvue/core';

export const expectedChallengeProvider = provideAppInitializer(() => {
  const filters = inject(AuthErrorFilterService);
  const id = 'MyApp.ExpectedChallenge';
  filters.add({
    id,
    executable: true,
    execute: error => error.status === 401 && error.error?.code === 'MyApp:ChallengeRequired',
  });
  onServiceDestroy(() => filters.remove(id));
});
```

Add this provider to root startup only when the backend deliberately returns that application-defined code. Keep the predicate narrow; claiming every 401 hides real session expiry. Authentication filters do not suppress RestService's global error reporting or its eventual authentication handler. For an intentionally caller-owned interaction, also own visible feedback and use the appropriate request reporting policy described in [HTTP errors](/core/http-errors).

## Verified session transitions and custom grants

`loginUsingGrant(grantType, parameters, options?)` exchanges a custom grant supported by the backend for a signed-in user. Account Pro uses it in specific workflows. Switching users or tenants still requires backend authorization. The application validates the replacement token and reads the corresponding configuration before activating the new session.

AuthGrantOptions can supply the expected tenant, an application-local redirectUrl and explicit allowedTenantOrigins. A response naming a new tenant origin must pass that allowlist; local return paths must stay inside the application. Concurrent session transitions/revision changes are rejected. The Promise returns an AuthGrantResult, including tenantDomain when supplied. The caller owns any required cross-origin continuation; this method does not promise that a redirect to that origin already occurred.

Use the module's complete workflow instead of exchanging tokens manually. `clearSession()` deliberately removes local identity and refreshes anonymous configuration without representing authorization-server end-session logout. Public logout is the operation for the user's sign-out intent.

## Storage, tabs and tenant identity

TokenStorage defaults to browser storage. withTokenStorage(ReplacementToken) selects another host implementation; a memory implementation changes persistence and cross-tab behavior.

Storage notifications coordinate external login/logout. Tenant transitions invalidate a token issued for another tenant and reload effective configuration. Read current user/policies from refreshed services. [Platform services](/utilities/platform) covers custom storage ownership.

## Related configuration

[Configuration](/guide/configuration) explains API/issuer addresses, [deployment](/development/deployment) covers callback/CORS registration and [HTTP errors](/core/http-errors) explains request feedback. Use [troubleshooting](/guide/troubleshooting) for login, callback and logout failures.
