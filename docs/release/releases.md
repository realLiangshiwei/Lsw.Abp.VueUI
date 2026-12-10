# Release notes

Use release notes to determine whether a target version changes the behavior your application relies on. This documentation follows `main`; compare the target release notes with your installed version.

## Find the published change

| Source | Use it for |
| --- | --- |
| [GitHub releases](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/releases) | Release tags and their published notes. |
| [CLI changelog](https://github.com/realLiangshiwei/Lsw.Abp.VueUI/blob/main/packages/cli/CHANGELOG.md) | Command, generation and integration changes on the current branch. |
| [Published CLI versions](https://www.npmjs.com/package/@lsw-abpvue/cli?activeTab=versions) | Available registry versions; inspect dist-tags separately. |
| Package `CHANGELOG.md` | Changes shipped with that exact package archive. |

Check the package actually involved. A CLI improvement may affect newly generated applications without changing an already maintained Vue page. A module bug fix may require upgrading that module's package or reconciling a released local copy.

## Read notes in application context

Identify changed public APIs/options, backend requirements, generated output and migration steps. Compare your installed version with the target, including intermediate changes when skipping releases. Distinguish a prerelease tag from the stable channel; do not assume `latest` selects alpha builds.

For local source, `update` summarizes relevant newer changelog sections when available. If notes are missing, compare the upstream implementation while maintaining your local copy. [Upgrading](./upgrading) describes the complete application workflow; [compatibility](./compatibility) records the documented backend and platform boundaries.

## Report an upgrade issue

Include the previous and target frontend versions, backend/module version, command or operation, and a minimal reproducible difference. Attach sanitized diagnostics and the first relevant error. This identifies whether the issue belongs to package resolution, generation, backend contract, local source or browser integration without exposing credentials.
