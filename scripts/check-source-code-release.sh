#!/usr/bin/env bash
# Releases module and theme source into a project that installed them from tarballs,
# and checks the three things the milestone asks for (M8 V5):
#   - the project still compiles
#   - not one import in its own `src` had to change
#   - what was released is recorded
set -euo pipefail
cd "$(dirname "$0")/.."

root="$(pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

echo "Packing"
for manifest in packages/*/package.json; do
  package="$(dirname "$manifest")"
  [ -d "$package/dist" ] || { echo "No dist in $package. Run 'pnpm build' first." >&2; exit 1; }
  (cd "$package" && pnpm pack --pack-destination "$work/tarballs" >/dev/null)
done

echo "Creating a project"
mkdir -p "$work/project"
(cd "$work/project" && node "$root/packages/cli/dist/bin.js" new Acme.BookStore \
  --no-backend --backend https://localhost:44335 --skip-install --skip-proxy \
  --modules account-pro,account-pro-admin,identity-pro,saas,audit-logging,language-management,text-template-management,openiddict-pro,gdpr,chat,file-management,cms-kit-pro,setting-management,feature-management >/dev/null)

app="$work/project/Acme.BookStore"

verify_styles() {
python3 - "$app/dist/assets" <<'PY'
from pathlib import Path
import sys
css = '\n'.join(path.read_text() for path in Path(sys.argv[1]).glob('*.css'))
for selector in ['.abp-organization-layout', '.abp-tenant-filters__panel', '.abp-audit-details__grid', '.abp-token-result']:
    if selector not in css:
        raise SystemExit('Missing application style: ' + selector)
PY
}

echo "Checking the default OSS application with installed packages"
(cd "$work/project" && node "$root/packages/cli/dist/bin.js" new Acme.Oss \
  --no-backend --skip-install --skip-proxy >/dev/null)
(cd "$work/project/Acme.Oss" && python3 "$root/scripts/local-tarball-deps.py" "$work/tarballs" && \
  pnpm install && pnpm typecheck && pnpm build >/dev/null)
(cd "$work/project/Acme.Oss" && node "$root/packages/cli/dist/bin.js" add-package \
  @lsw-abpvue/tenant-management --with-source-code >/dev/null && pnpm typecheck && pnpm build >/dev/null)
[ -f "$work/project/Acme.Oss/packages/tenant-management/proxy/src/index.ts" ] || {
  echo "Missing released OSS tenant management proxy" >&2; exit 1;
}

echo "Checking a trimmed application with backend text delivery"
(cd "$work/project" && node "$root/packages/cli/dist/bin.js" new Acme.Trimmed \
  --no-backend --skip-install --skip-proxy \
  --modules setting-management,chat,file-management,cms-kit-pro >/dev/null)
(cd "$work/project/Acme.Trimmed" && python3 "$root/scripts/local-tarball-deps.py" "$work/tarballs" && \
  pnpm install && pnpm typecheck && pnpm build >/dev/null)
node --input-type=module - "$work/project/Acme.Trimmed" <<'JS'
import { existsSync, readFileSync } from 'node:fs';
const root = process.argv[2];
const manifest = JSON.parse(readFileSync(`${root}/package.json`, 'utf8'));
for (const name of ['account', 'identity', 'tenant-management', 'feature-management']) {
  if (manifest.dependencies[`@lsw-abpvue/${name}`]) throw new TypeError(`Unselected dependency: ${name}.`);
}
const texts = JSON.parse(readFileSync(`${root}/.abpvue/backend-localization/en.json`, 'utf8')).texts;
for (const key of ['ChatUi:NewChat', 'FileManagementUi:GridView', 'CmsKitProUi:Code']) {
  if (!texts[key]) throw new TypeError(`Missing backend text ${key}.`);
}
if (existsSync(`${root}/public/localization`)) throw new TypeError('Backend texts must stay out of public/.');
JS

cat > "$app/src/openiddict-consumer.ts" <<'TS'
import { createOpenIddictProRoutes, OpenIddictProComponents } from '@lsw-abpvue/openiddict-pro';
import { provideOpenIddictProConfig, type OpenIddictProPolicyName } from '@lsw-abpvue/openiddict-pro/config';
import { ApplicationService, ScopeService } from '@lsw-abpvue/openiddict-pro/proxy';
import type { FileManagementPolicyName } from '@lsw-abpvue/file-management/config';
import type { CmsKitProAdminPolicyName } from '@lsw-abpvue/cms-kit-pro/config';
import type { IdentityProPolicyName } from '@lsw-abpvue/identity-pro/config';
import type { AuditLoggingPolicyName } from '@lsw-abpvue/audit-logging/config';
import type { LanguageManagementPolicyName } from '@lsw-abpvue/language-management/config';
import type { TextTemplateManagementPolicyName } from '@lsw-abpvue/text-template-management/config';
declare module '@lsw-abpvue/core' {
  interface AbpKnownPolicyName extends Record<OpenIddictProPolicyName | IdentityProPolicyName | AuditLoggingPolicyName | LanguageManagementPolicyName | TextTemplateManagementPolicyName | FileManagementPolicyName | CmsKitProAdminPolicyName, true> {}
}
export const openIddictConsumer = [createOpenIddictProRoutes(), provideOpenIddictProConfig(), OpenIddictProComponents, ApplicationService, ScopeService];
TS

cat > "$app/src/file-management-consumer.ts" <<'TS'
import '@lsw-abpvue/file-management/style.css';
import '@lsw-abpvue/permission-management/style.css';
import { createFileManagementRoutes, FileManagementComponents } from '@lsw-abpvue/file-management';
import { provideFileManagementConfig, withFileUploadOptions } from '@lsw-abpvue/file-management/config';
import { DirectoryDescriptorService, FileDescriptorService } from '@lsw-abpvue/file-management/proxy';
export const fileManagementConsumer = [createFileManagementRoutes(), FileManagementComponents, provideFileManagementConfig(withFileUploadOptions({ maxNumberOfFiles: 3 })), DirectoryDescriptorService, FileDescriptorService];
TS

cat > "$app/src/gdpr-consumer.ts" <<'TS'
import '@lsw-abpvue/gdpr/style.css';
import { createGdprRoutes, GdprComponents } from '@lsw-abpvue/gdpr';
import { provideGdprConfig, withCookieConsentOptions } from '@lsw-abpvue/gdpr/config';
import { GdprRequestService } from '@lsw-abpvue/gdpr/proxy';
export const gdprConsumer = [createGdprRoutes(), GdprComponents, provideGdprConfig(withCookieConsentOptions({ isEnabled: false })), GdprRequestService];
TS

if [ -n "${ABPVUE_CONSUMER_FIXTURES:-}" ]; then
cp "${ABPVUE_CONSUMER_FIXTURES}/pro-consumer-contract.ts" "$app/src/pro-consumer-contract.ts"
cp "${ABPVUE_CONSUMER_FIXTURES}/ProConsumerTable.vue" "$app/src/ProConsumerTable.vue"
cp "$root/e2e/fixtures/application-configuration.json" "$app/src/pro-consumer-configuration.json"
cat > "$app/src/pro-consumer.ts" <<'TS'
import type { ApplicationConfigurationDto } from '@lsw-abpvue/core';
import configuration from './pro-consumer-configuration.json';
import { verifyCommercialConsumer } from './pro-consumer-contract.js';

verifyCommercialConsumer(configuration as unknown as ApplicationConfigurationDto);
TS
printf '\nimport "./pro-consumer.js";\n' >> "$app/src/main.ts"

fi

# Install the candidate tarballs; every other dependency comes from the registry.
(cd "$app" && python3 "$root/scripts/local-tarball-deps.py" "$work/tarballs")

echo "Installing"
(cd "$app" && pnpm install)

echo "Checking the generated PRO application before releasing source"
(cd "$app" && pnpm typecheck && pnpm build >/dev/null)
verify_styles

before="$(cd "$app/src" && find . -type f | sort | xargs shasum | shasum)"

# `all` is the module UIs; the theme is named because a stylesheet entry point is the
# one shape nothing else covers.
echo "Releasing the source of every module, and the theme"
(cd "$app" && node "$root/packages/cli/dist/bin.js" add-package \
  all,@lsw-abpvue/theme-basic --with-source-code)

after="$(cd "$app/src" && find . -type f | sort | xargs shasum | shasum)"
if [ "$before" != "$after" ]; then
  echo "The application's own source changed; releasing a package must not touch it." >&2
  exit 1
fi
echo "  the application's own source is untouched"

for entry in packages/cms-kit-pro/src/index.ts packages/cms-kit-pro/config/src/index.ts \
             packages/cms-kit-pro/common/src/index.ts packages/cms-kit-pro/proxy/src/index.ts \
             packages/cms-kit-pro/src/components/AbpCmsHtmlEditor.vue \
             packages/file-management/src/index.ts packages/file-management/config/src/index.ts \
             packages/file-management/common/src/index.ts packages/file-management/proxy/src/index.ts \
             packages/file-management/src/styles/style.css \
             packages/identity/src/index.ts packages/identity/config/src/index.ts \
             packages/identity/proxy/src/index.ts packages/account/config/src/index.ts \
             packages/identity-pro/src/index.ts packages/identity-pro/config/src/index.ts \
             packages/identity-pro/proxy/src/index.ts packages/identity-pro/src/styles/style.css \
             packages/account-pro/src/index.ts packages/account-pro/config/src/index.ts \
             packages/account-pro/proxy/src/index.ts \
             packages/account-pro/admin/src/index.ts \
             packages/account-pro/admin/config/src/index.ts \
             packages/audit-logging/src/index.ts packages/audit-logging/config/src/index.ts \
             packages/audit-logging/proxy/src/index.ts packages/audit-logging/src/styles/style.css \
             packages/saas/src/index.ts packages/saas/config/src/index.ts \
             packages/saas/proxy/src/index.ts packages/saas/src/styles/style.css \
             packages/language-management/src/index.ts packages/language-management/config/src/index.ts \
             packages/language-management/proxy/src/index.ts \
             packages/text-template-management/src/index.ts packages/text-template-management/common/src/index.ts \
             packages/text-template-management/config/src/index.ts packages/text-template-management/proxy/src/index.ts \
             packages/openiddict-pro/src/index.ts packages/openiddict-pro/config/src/index.ts \
             packages/openiddict-pro/proxy/src/index.ts packages/openiddict-pro/src/styles/style.css \
             packages/gdpr/src/index.ts packages/gdpr/config/src/index.ts \
             packages/gdpr/proxy/src/index.ts packages/gdpr/src/styles/style.css \
             packages/chat/src/index.ts packages/chat/config/src/index.ts \
             packages/chat/proxy/src/index.ts packages/chat/src/styles/style.css \
             packages/theme-basic/src/styles/style.css .abpvue/source-code.json; do
  [ -f "$app/$entry" ] || { echo "Missing $entry" >&2; exit 1; }
done
echo "  every entry point and the record are there"

node --input-type=module - "$app" "$root" <<'JS'
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const root = process.argv[2];
const { readConfigFile, sys } = createRequire(`${process.argv[3]}/package.json`)('typescript');
const record = JSON.parse(readFileSync(`${root}/.abpvue/source-code.json`, 'utf8'));
if (record.packages['@lsw-abpvue/tenant-management']) throw new TypeError('The SaaS application must not install the OSS tenant UI.');
const result = readConfigFile(`${root}/tsconfig.json`, sys.readFile);
if (result.error) throw new TypeError('The released TypeScript configuration cannot be read.');
const config = result.config;
for (const name of ['identity-pro', 'account-pro', 'audit-logging', 'saas', 'language-management', 'text-template-management', 'openiddict-pro', 'gdpr', 'chat', 'cms-kit-pro']) {
  if (!record.packages[`@lsw-abpvue/${name}`]) throw new TypeError(`Missing source record for ${name}.`);
  for (const entry of ['', '/config', '/proxy', ...(['text-template-management', 'cms-kit-pro'].includes(name) ? ['/common'] : [])]) {
    if (!config.compilerOptions.paths[`@lsw-abpvue/${name}${entry}`]) {
      throw new TypeError(`Missing released source alias for ${name}${entry}.`);
    }
  }
}
JS

# What `all` leaves on npm: the layers a provider replaces, and nothing else.
remaining="$(node -e '
const released = Object.keys(require(process.argv[1]).packages);
const declared = Object.keys(require(process.argv[2]).dependencies).filter(n => n.startsWith("@lsw-abpvue/"));
console.log(declared.filter(n => !released.includes(n)).sort().join(" "));
' "$app/.abpvue/source-code.json" "$app/package.json")"
echo "  still on npm: $remaining"

# The released source imports what its package depended on, and the release added those
# to the project. A user does the same thing the note tells them to.
echo "Installing again, for what the release added"
# CI freezes existing lockfiles by default, but the release just changed the manifest.
(cd "$app" && pnpm install --no-frozen-lockfile)

echo "Type-checking the project"
(cd "$app" && ./node_modules/.bin/vue-tsc -p tsconfig.json)

echo "Building it"
(cd "$app" && ./node_modules/.bin/vite build --logLevel error >/dev/null)
verify_styles

if [ -n "${ABPVUE_CONSUMER_FIXTURES:-}" ]; then
echo "Running commercial contributors against the released source"
(cd "$app" && ./node_modules/.bin/vite build --ssr src/pro-consumer.ts \
  --outDir .pro-consumer-runtime --logLevel error >/dev/null)
(cd "$app" && node .pro-consumer-runtime/pro-consumer.js)

fi

echo "OK"
