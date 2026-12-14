# Customize package source

To change a package's internal implementation, you can copy its installed source into your application and keep the existing import paths. From then on, **you'll need to merge upstream fixes into your local copy by hand**.

## When to copy source {#choose-the-customization-boundary}

- To change columns, actions or fields in a built-in module, start with [page extensions](/concepts/extensions).
- To change a page or control, consider slots, [component replacement](/customization/replacement) or a custom theme control.
- To change a page generated for your application, edit the page file directly.

If these options don't cover your change, copy only the packages you need to modify.

## Preview and copy {#preview-and-release}

This example uses [Identity](/modules/identity). Install `@lsw-abpvue/identity` with your package manager and set up the module. In the frontend directory, list the available modules and preview the changes.

```bash
pnpm abpv add-package --list-source-ready
pnpm abpv add-package @lsw-abpvue/identity --with-source-code --dry-run
```

Check the package name, version and destination, then copy the source and install any new dependencies.

```bash
pnpm abpv add-package @lsw-abpvue/identity --with-source-code
pnpm install
```

Check these files in the frontend directory.

```text
vue/
├── packages/identity/
├── package.json
├── tsconfig.json
└── .abpvue/source-code.json
```

- **Source files** go in `packages/identity/`. The CLI refuses to overwrite existing directories or copy two packages with the same short name to one directory.
- **Import paths** in `tsconfig.json` point to local source through `paths`. The template's Vite configuration reads these mappings to generate aliases. Your code still imports from `@lsw-abpvue/identity`.
- **Dependencies** still include the original npm package. The CLI adds missing dependencies to the application's `package.json` so pnpm can resolve them from the new directory.
- **The source record** in `.abpvue/source-code.json` stores the package name, original version and local path. Commit it with the copied source, configuration and dependency changes.

## Copy multiple packages {#release-several-packages-deliberately}

Separate package names with commas. The `all` option selects modules listed as direct dependencies. Specify framework and theme packages by name. For example, to copy all modules and Basic Theme together, run the following in a project where you haven't copied these packages yet.

```bash
pnpm abpv add-package all,@lsw-abpvue/theme-basic --with-source-code
pnpm install
```

When combining copied and installed packages, keep a single instance of each shared package that defines [injection tokens](/concepts/dependency-injection).

If you used both `--skip-install` and `--with-source-code` when creating the project, install the dependencies first. Then run the [add-package command](/cli/#add-package) printed by the CLI.

## Upgrade a local copy

Both `pnpm abpv doctor` and `pnpm abpv update` list local copies. Your application keeps loading local source after an npm upgrade. The `update` command can summarize relevant changes and leaves local files and the original version record intact.

1. Find the original version in `.abpvue/source-code.json`. Compare its upstream source with the target version.
2. Merge relevant fixes by hand, preserve application changes and record the versions and changes you merged.
3. Run `pnpm typecheck` and `pnpm build`, then verify the affected pages and backend requests.

## Return to the installed package

1. Save your edits. Remove the copied directory, the corresponding TypeScript paths and the entry in `.abpvue/source-code.json`. Remove any build aliases you added manually.
2. Keep a compatible npm dependency in `package.json`, run `pnpm install` and restart the development server.
3. Confirm that imports resolve to the installed package. Verify any features that depended on your local changes before clearing backups.
