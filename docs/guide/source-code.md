# Maintain package source

Local source release copies an installed package's published source into your application while preserving its import name. Choose it when contributors, slots or component replacement cannot express the required change and you are ready to maintain the copied implementation across upgrades.

## Choose the customization boundary

| Need | Prefer |
| --- | --- |
| Change module columns/actions/fields | Supported contributor options. |
| Change one page or control implementation | Stable component replacement or a custom theme control. |
| Change your generated business page | Edit the application page directly. |
| Change package internals beyond those contracts | Release only the necessary package source. |

Source release is not module installation. Install the package with your package manager and follow its module integration guide first. `abpv add-package` without `--with-source-code` rejects the operation and tells you to use the package manager.

## Preview and release

From the frontend directory:

```bash
pnpm abpv add-package --list-source-ready
pnpm abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
pnpm abpv add-package @lsw-abpvue/identity --with-source-code
pnpm install
```

```text
vue/
├── packages/identity/
├── src/
├── tsconfig.json
└── .abpvue/source-code.json
```

Paths and build aliases resolve the original package name to local source, so application imports do not need a search-and-replace. Published runtime dependencies needed by that source become direct dependencies of the application. Reinstall before building: pnpm's strict dependency layout cannot rely on the old package's private node_modules tree once the source lives elsewhere.

The source record stores package, path and original release version. Existing destination directories are protected, and two scoped packages with the same basename cannot silently share a destination. Keep the reviewed source, aliases, manifest changes and record in version control.

## Release several packages deliberately

```bash
pnpm abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
```

`all` selects releasable module packages. Framework and theme packages require explicit names. The command needs installed packages; `new --skip-install --with-source-code ...` defers copying until after installation. See [CLI source release](/cli/#add-package) for command behavior.

Do not release every package merely to adjust one page. The more implementation you own, the more upstream changes you need to compare manually. Preserve one shared instance of token-owning dependencies when combining copied and installed packages.

## Upgrade a local copy

`abpv update` and `doctor` report released source. Update can summarize newer relevant package changelog sections, but it does not merge implementation changes, replace local files or advance the original source-version record. A changed npm version does not update the code selected by your local aliases.

Compare the recorded baseline with the target source, apply relevant fixes and resolve your application changes. Then run types/build and the affected backend/browser workflows. Keep the source baseline and your reconciliation history clear; do not treat a changelog summary as an automatic migration.

## Return to the installed package

Remove the copied directory, its TypeScript paths and corresponding build aliases, and its entry in `.abpvue/source-code.json`. Keep or restore a compatible npm dependency and reinstall. Verify resolution uses the published package and that the application no longer depends on local-only modifications before deleting your recovery branch or backup.
