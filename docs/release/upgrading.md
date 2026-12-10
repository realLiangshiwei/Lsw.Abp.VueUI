# Upgrade an application

An upgrade changes an installed contract. Plan frontend packages, backend modules, generated business proxies and local source separately, then verify the combined application. Updating the manifest alone does not reconcile every layer.

## Choose and inspect the target

Read [release notes](./releases) and [compatibility](./compatibility). Keep all public ABP Vue packages, including the CLI, on the same target release. Use an exact target for a reproducible upgrade, or explicitly choose a prerelease tag when that is intended.

```bash
pnpm abpv update --dry-run
pnpm abpv update --tag alpha --dry-run
```

Inspect which semver ranges change and which entries are left alone. File/Git references and registry tags are intentional dependency forms, not ordinary numeric ranges. Released local source requires a separate merge. Preserve a clean baseline and lockfile before applying changes.

## Apply package changes

```bash
pnpm abpv update --to 0.1.0
pnpm install
pnpm typecheck
pnpm build
```

Replace the example version with the chosen published target. `update` retains a range's modifier and runs registered migrations in order. It does not install packages, upgrade .NET dependencies, regenerate proxies, replace a business page or merge local source. Check the manifest and install log before interpreting a runtime failure.

## Reconcile generated and local code

If the backend changed, refresh business proxies with recorded options and review the DTO/service/validator diff. Keep generated files and generation metadata together. Adapt application code to changed nullability, request shapes and policy names rather than hand-editing proxy output.

A generated business page is application-owned. Adjust its implementation manually after API changes. `generate --force` explicitly replaces the whole page; it is not an incremental upgrade tool.

For released package source, compare the recorded source baseline with target upstream source and merge relevant changes. The CLI's changelog summary can guide that comparison but does not change the local implementation or its source record. See [source maintenance](/guide/source-code).

## Verify before promotion

Run application tests and the workflows affected by release changes. Include login/callback, refresh and logout if authentication or configuration changed; verify My account resolves to the intended local/remote provider. For modules, test policy denial, tenant context, an affected read/write workflow and localization. A missing menu can be a permission/feature/configuration issue rather than a package installation problem.

Deploy compatible static assets, runtime configuration and backend contracts together. Preserve the prior deployable version and data migration strategy. Reverting only frontend package numbers cannot undo a backend schema migration or repair incompatible DTOs. Follow [deployment](/development/deployment) for promotion and rollback boundaries.
