# Testing applications

An application needs checks at several boundaries: typed composition, component/service behavior, the real backend contract and the browser authentication flow. Generated applications include typecheck/build scripts; they do not currently generate an application Vitest configuration.

## Choose the test boundary

| Check | Cover |
| --- | --- |
| Type check and build | Public imports, DTO usage and bundling |
| Component/service test | Visible behavior with deliberate providers |
| Real backend integration | Authenticated endpoints, validation and data round-trips |
| Browser workflow | Callback, route refresh, CORS, permissions and keyboard interaction |

Start with a behavior that matters: denied actions stay unavailable, rejected saves preserve values, late requests do not overwrite current data, and confirmed writes refresh the right context. Tests should assert these outcomes rather than internal ref names.

## Configure application unit tests

The generated app has its own lockfile. Add these entries to the
`overrides` in its `pnpm-workspace.yaml` to use the same patched transitive
dependencies as this repository for `@vue/test-utils`.

```yaml
overrides:
  'js-beautify@2.0.3>glob': '14.0.9'
  'editorconfig@3.0.2>minimatch': '11.0.12'
```

Install the test tools from the generated frontend directory.

```bash
pnpm add -D vitest@4.1.12 @vue/test-utils@2.6.0 happy-dom@21.0.4 @vitejs/plugin-vue@6.1.1
```

Create vitest.config.ts:

```ts
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    include: ['src/**/*.spec.ts'],
    clearMocks: true,
  },
});
```

Add test/test:run scripts:

```json
{
  "test": "vitest",
  "test:run": "vitest run"
}
```

These entries belong in package.json scripts. This minimal configuration uses explicit imports; it does not reproduce the application’s auto-import plugin. Configure the same plugins deliberately when testing pages that rely on auto-imports. Do not execute production main.ts to initialize a unit-test component.

## Exercise a public permission contract

Copy the component into src/components/PermissionButton.vue:

<<< ../examples/PermissionButton.vue

Place the complete test beside it:

<<< ../examples/PermissionButton.spec.ts

The injector registers Core configuration but does not run application initializers, so no backend request is made. ABP_INJECTOR_KEY bridges it into the Vue wrapper. The test starts denied, updates ConfigStateService, awaits the render and asserts the user-visible button. It unmounts the component before destroying its injector.

## Provide dependencies and lifecycle

Replace an application service with a typed useValue provider when testing its consumer. The replacement must satisfy the public token’s contract. Resolve services with injector.get or injector.runInContext; lifecycle composables need setup or a properly disposed effect scope.

A component using localization, router navigation or theme overlays needs the corresponding globals/plugins/providers and hosts. createAbpApp is an option for integration setup, but normal Core initialization loads backend configuration. Decide explicitly whether that is a real integration test or whether its configuration dependencies are substituted.

For races, substitute the public service or RestService with a delayed Promise that deliberately ignores cancellation. Change user/tenant/policy before resolving it and assert that old details cannot reopen, old rows cannot replace the new context and old completions cannot announce success. Also test normal completion so suppression does not hide valid results. Await actual Promises and Vue updates rather than fixed sleeps. Unmount wrappers, destroy owned injectors, remove appended DOM containers and dispose timers/listeners. Teleported dialogs otherwise survive into another scenario. A test that leaks its service scope can pass alone and fail in a suite.

## Verify the real backend

Use an isolated development account and identifiable records against the solution’s actual version. Authenticate through its supported flow and exercise validation, tenant context, concurrency stamps and extra-property round trips. Assert a fresh GET after a successful write to verify the saved values.

Label backend metadata fixtures as offline inputs. Use the real backend to check policies, database mappings and client redirect registration. Never let integration cleanup remove unrelated records or reset shared development data.

## Verify browser workflows

Cover login callback, direct-route refresh, restored session/policies, My account and logout return. Then check denied permissions, tenant changes during pending requests, failed saves, discard confirmation and keyboard focus. Inspect requests when diagnosing CORS/cookies; those are browser boundaries rather than unit-test DOM behavior.

Run the application checks after edits:

```bash
pnpm test:run
pnpm typecheck
pnpm build
```

## Framework and theme-author checks

Repository gates check public declarations, tarball consumers, architecture rules and package sizes. Complete documentation examples are type-checked and selected examples run in repository tests. Applications add their own backend and browser tests using the setup above.

Theme authors can use runThemeContractTests from @lsw-abpvue/theme-shared/testing for keyboard, focus and disabled-state contracts. Pair that suite with visual checks on real module pages. See [theme authoring](/customization/create-theme), [HTTP failures](/core/http-errors) and [deployment verification](/development/deployment).
