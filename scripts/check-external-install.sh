#!/usr/bin/env bash
# Installs the packed packages into a clean project outside the workspace and checks the
# two things a workspace can never prove on its own (M1 V7, DoD 2.2):
#   - a consumer gets exactly one physical copy of each package, so the DI tokens, which
#     are symbols, stay comparable
#   - the published declarations are usable from a project that only did `pnpm add`
set -euo pipefail
cd "$(dirname "$0")/.."

root="$(pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

echo "Packing"
for manifest in packages/*/package.json; do
  package="$(dirname "$manifest")"
  [ -d "$package/dist" ] || { echo "No dist in $package. Run 'pnpm build' first." >&2; exit 1; }
  # pnpm, not npm: only pnpm rewrites `workspace:^` into a real version range, and
  # shipping that protocol in peerDependencies breaks every consumer.
  (cd "$package" && pnpm pack --pack-destination "$work" >/dev/null)
done
ls "$work" | sed 's/^/  /'

for tarball in "$work"/*.tgz; do
  if tar -xzOf "$tarball" package/package.json |
    python3 -c 'import json,sys; m=json.load(sys.stdin); print("\n".join(f"{f}.{n}={v}" for f in ("dependencies","peerDependencies","optionalDependencies") for n,v in m.get(f,{}).items() if str(v).startswith("workspace:")))' |
    grep .; then
    echo "$(basename "$tarball") still carries the workspace protocol." >&2
    exit 1
  fi
done

# `vue-demi` arrives under reka-ui, through @floating-ui/vue, and writes its Vue 2 / Vue 3
# shim in a postinstall. A consumer has to allow that build, so the check installs the way
# one that read the README would.
cd "$work"
cat > package.json <<'JSON'
{
  "name": "external-consumer",
  "private": true,
  "type": "module",
  "dependencies": {
    "vue": "3.5.41",
    "vue-router": "^4.5.1",
    "bootstrap": "^5.3.8",
    "bootstrap-icons": "^1.13.1"
  }
}
JSON

cat > pnpm-workspace.yaml <<'YAML'
allowBuilds:
  vue-demi: true
YAML

cat > app.ts <<'TS'
import { AbpPermission, createInjector, defineService, inject, InternalStore, MemoryTokenStorage, PermissionService } from '@lsw-abpvue/core';
import { AbpDynamicLayout, lazyRoutes, provideAbpRouter } from '@lsw-abpvue/core/router';
import { provideAbpOAuth, withTokenStorage } from '@lsw-abpvue/oauth';
import { provideAbpThemeBasic } from '@lsw-abpvue/theme-basic';
import { AbpModal, provideThemeComponents, useAbpForm, Validators } from '@lsw-abpvue/theme-shared';
import { EntityAction, EntityProp, ExtensionsService, PropType } from '@lsw-abpvue/components';
import { EntityProp as EntityPropFromSubpath } from '@lsw-abpvue/components/extensible';
import { interpolate } from '@lsw-abpvue/utils';
import { AccountComponents, TenantBoxService } from '@lsw-abpvue/account-core';
import type { ProfileDto } from '@lsw-abpvue/account-core/proxy';
import { createAccountRoutes, ManageProfileTabs } from '@lsw-abpvue/account';
import { provideAccountConfig } from '@lsw-abpvue/account/config';
import { createAccountProRoutes, AccountProComponents, PersonalSettingsTab as ProPersonalSettingsTab, type AccountProConfigOptions } from '@lsw-abpvue/account-pro';
import { provideAccountProConfig, AccountProProfileTabs } from '@lsw-abpvue/account-pro/config';
import { AccountSettings as ProAccountSettings } from '@lsw-abpvue/account-pro/admin';
import { AccountSettingsService as ProAccountSettingsService } from '@lsw-abpvue/account-pro/proxy';
import { provideAccountProAdminConfig } from '@lsw-abpvue/account-pro/admin/config';
import type { ProfileDto as ProProfileDto, ProfilePictureSourceDto } from '@lsw-abpvue/account-pro/proxy';
import { createIdentityRoutes, IdentityComponents } from '@lsw-abpvue/identity';
import { provideIdentityConfig, IdentityPolicyNames } from '@lsw-abpvue/identity/config';
import type { IdentityUserDto } from '@lsw-abpvue/identity/proxy';
import { createIdentityProRoutes, IdentityComponents as ProIdentityComponents, UsersPage as ProUsersPage, type IdentityProConfigOptions } from '@lsw-abpvue/identity-pro';
import { provideIdentityProConfig } from '@lsw-abpvue/identity-pro/config';
import { IdentityUserService as ProIdentityUserService } from '@lsw-abpvue/identity-pro/proxy';
import type { IdentityUserDto as ProIdentityUserDto, IdentityUserUpdatePasswordInput } from '@lsw-abpvue/identity-pro/proxy';
import { flatten, PermissionManagementComponents } from '@lsw-abpvue/permission-management';
import { changedFeatures, FeatureManagementComponents, flattenFeatures } from '@lsw-abpvue/feature-management';
import { provideFeatureManagementConfig } from '@lsw-abpvue/feature-management/config';
import type { FeatureDto } from '@lsw-abpvue/feature-management/proxy';
import { createTenantManagementRoutes, TenantManagementComponents } from '@lsw-abpvue/tenant-management';
import { provideTenantManagementConfig, TenantManagementPolicyNames } from '@lsw-abpvue/tenant-management/config';
import type { TenantDto } from '@lsw-abpvue/tenant-management/proxy';
import { AbpTenantsPage as SaasTenantsPage, createSaasRoutes, SaasComponents, type SaasConfigOptions } from '@lsw-abpvue/saas';
import { provideSaasConfig, SaasPolicyNames } from '@lsw-abpvue/saas/config';
import { TenantService as SaasTenantService, TenantActivationState, type SaasTenantDto } from '@lsw-abpvue/saas/proxy';
import { createSettingManagementRoutes, SettingManagementComponents } from '@lsw-abpvue/setting-management';
import { provideSettingManagementConfig, SettingTabsService } from '@lsw-abpvue/setting-management/config';
import type { EmailSettingsDto } from '@lsw-abpvue/setting-management/proxy';
import { AbpApplicationsPage, AbpScopesPage, createOpenIddictProRoutes, OpenIddictProComponents, defaultApplicationsTypeList, defaultUriPattern, hashSetParser, type OpenIddictProConfigOptions } from '@lsw-abpvue/openiddict-pro';
import { provideOpenIddictProConfig } from '@lsw-abpvue/openiddict-pro/config';
import { ApplicationService, ScopeService, type ApplicationDto } from '@lsw-abpvue/openiddict-pro/proxy';
import { AbpLanguagesPage, createLanguageManagementRoutes, LanguageManagementComponents, type LanguageManagementConfigOptions } from '@lsw-abpvue/language-management';
import { provideLanguageManagementConfig, LANGUAGE_MANAGEMENT_FEATURES } from '@lsw-abpvue/language-management/config';
import { LanguageService, LanguageTextService, type LanguageDto } from '@lsw-abpvue/language-management/proxy';
import { AbpTextTemplatesPage, AbpTemplateContentsPage, AbpInlineTemplateContentPage, createTextTemplateManagementRoutes, TextTemplateManagementComponents, type TextTemplateManagementConfigOptions } from '@lsw-abpvue/text-template-management';
import { provideTextTemplateManagementConfig, TEXT_TEMPLATE_MANAGEMENT_FEATURES } from '@lsw-abpvue/text-template-management/config';
import { TemplateContentService, type TemplateDefinitionDto } from '@lsw-abpvue/text-template-management/proxy';
import { AbpGdprPage, createGdprRoutes, GdprComponents, type GdprConfigOptions } from '@lsw-abpvue/gdpr';
import { AbpGdprCookieConsent, provideGdprConfig, withCookieConsentOptions } from '@lsw-abpvue/gdpr/config';
import { GdprRequestService, type GdprRequestDto } from '@lsw-abpvue/gdpr/proxy';
import { AbpChatPage, ChatComponents, createChatRoutes } from '@lsw-abpvue/chat';
import { AbpChatIcon, provideChatConfig } from '@lsw-abpvue/chat/config';
import { ConversationService as ChatConversationService, type SendMessageInput } from '@lsw-abpvue/chat/proxy';

export const chatPageIsTyped: IsAny<typeof AbpChatPage> extends false ? true : never = true;
export const chatIconIsTyped: IsAny<typeof AbpChatIcon> extends false ? true : never = true;
export const chatComponentKey: 'Chat.ChatComponent' = ChatComponents.Chat;
export const chatRoutes = createChatRoutes();
export const chatHidesBreadcrumb: boolean | undefined = chatRoutes[0]?.meta?.hideBreadcrumb;
export const chatConfig = provideChatConfig();
export const chatSend = (input: SendMessageInput) => createInjector([]).get(ChatConversationService).sendMessage(input);

export const gdprPageIsTyped: IsAny<typeof AbpGdprPage> extends false ? true : never = true;
export const gdprConsentIsTyped: IsAny<typeof AbpGdprCookieConsent> extends false ? true : never = true;
export const gdprOptions: GdprConfigOptions = {
  createFormPropContributors: {
    [GdprComponents.PersonalData]: [props => props.addTail(EntityProp.create<GdprRequestDto>({
      name: 'id', type: PropType.String, valueResolver: data => data.record.id,
    }))],
  },
};
export const gdprRoutes = createGdprRoutes(gdprOptions);
export const gdprConfig = provideGdprConfig(withCookieConsentOptions({ isEnabled: false }));
export const gdprEligibility = (): Promise<boolean> => createInjector([]).get(GdprRequestService).isNewRequestAllowed();

const Greeter = defineService('Greeter', () => {
  const store = new InternalStore<{ template: string }>({ template: 'Hei {0}.' });
  return { greet: (name: string) => interpolate(store.state.value.template, [name]) };
});

export const greeting: string = createInjector([]).get(Greeter).greet('ABP');
export const injected = () => inject(Greeter);

// A component compiled from an .vue file has to arrive as a real type, not `any`
// (milestone V6): `any` would make every misuse in a consumer's template compile.
type IsAny<T> = 0 extends 1 & T ? true : false;
export const componentIsTyped: IsAny<typeof AbpPermission> extends false ? true : never = true;
export const proComponentIsTyped: IsAny<typeof ProUsersPage> extends false ? true : never = true;
export const proUserComponentKey: typeof IdentityComponents.Users = ProIdentityComponents.Users;
export const proRoleComponentKey: typeof IdentityComponents.Roles = ProIdentityComponents.Roles;
export const accountTabIsTyped: IsAny<typeof ProPersonalSettingsTab> extends false ? true : never = true;
export const accountSettingsIsTyped: IsAny<typeof ProAccountSettings> extends false ? true : never = true;
export const proAccountOptions: AccountProConfigOptions = {
  personelInfoEntityPropContributors: {
    [AccountProComponents.PersonalSettings]: [props => props.dropByValue('timezone', (p, n) => p.name === n)],
  },
};
export const proAccountRoutes = createAccountProRoutes(proAccountOptions);
export const proAccountConfig = [provideAccountProConfig(), provideAccountProAdminConfig()];
export const proAccountTab: string = AccountProProfileTabs.PersonalInfo;
export const proAccountTimezone: ProProfileDto['timezone'] = 'UTC';
export const proProfilePicture: ProfilePictureSourceDto['fileContent'] = 'base64-picture';
export const accountIdleSettings = () => createInjector([]).get(ProAccountSettingsService).getIdle();
export const proOptions: IdentityProConfigOptions = {
  entityPropContributors: {
    [ProIdentityComponents.Users]: [props => props.addTail(EntityProp.create<ProIdentityUserDto>({
      name: 'twoFactorEnabled', type: PropType.Boolean,
      valueResolver: data => data.record.supportTwoFactor && data.record.twoFactorEnabled,
    }))],
  },
};
export const proRoutes = createIdentityProRoutes(proOptions);
export const proConfig = provideIdentityProConfig();
export const proPassword = (id: string, input: IdentityUserUpdatePasswordInput): Promise<void> =>
  createInjector([]).get(ProIdentityUserService).updatePassword(id, input);

// The secondary entry point resolves, and the main one it imports is the same instance.
export const routing = provideAbpRouter([
  lazyRoutes('/identity', () => import('@lsw-abpvue/core').then(() => [])),
]);
export const layoutIsTyped: IsAny<typeof AbpDynamicLayout> extends false ? true : never = true;

// The authentication package resolves the same `core` as the app does, which is what
// makes `withTokenStorage` accept a token defined over there.
export const authentication = provideAbpOAuth(withTokenStorage(MemoryTokenStorage));

// The contract layer arrives as contracts: the stand-in components are real types, and a
// theme registers against the same tokens the contracts were resolved from.
export const modalIsTyped: IsAny<typeof AbpModal> extends false ? true : never = true;
export const theme = provideAbpThemeBasic();
export const override = provideThemeComponents({ AbpSpinner: AbpModal });

// The extension system: the subpath an Angular application knows the package by is the
// same module, so a contributor registered through either one lands in the same list.
export const column = EntityProp.create({ type: PropType.String, name: 'userName' });
export const oneExtensionSystem: true = (EntityProp === EntityPropFromSubpath) as true;
export const extensions = createInjector([]).get(ExtensionsService).entityProps.get('X').props;

// The module packages: three entry points each, and the pages typed against the DTOs
// their own proxy declares.
export const modules = [
  ...createIdentityRoutes({
    entityPropContributors: {
      [IdentityComponents.Users]: [list => list.dropByValue('email', (p, n) => p.name === n)],
    },
  }),
  ...createAccountRoutes({ appName: 'Vue' }),
  ...createTenantManagementRoutes({
    entityPropContributors: {
      [TenantManagementComponents.Tenants]: [list => list.dropByValue('name', (p, n) => p.name === n)],
    },
  }),
  ...createSettingManagementRoutes(),
];
export const moduleConfig = [
  provideAccountConfig(),
  provideIdentityConfig(),
  provideTenantManagementConfig(),
  // Setting management before feature management: the tab tree is in the first, and the
  // second puts one of its own into it.
  provideSettingManagementConfig(),
  provideFeatureManagementConfig(),
];
export const policy: string = IdentityPolicyNames.UsersCreate;
export const tabs: string = ManageProfileTabs.PersonalSettings;
export const dialogKey: string = PermissionManagementComponents.PermissionManagement;
export const tenantBoxKey: string = AccountComponents.TenantBox;
export const switchTenant = () => createInjector([]).get(TenantBoxService).switchTo('acme');
export const grants = flatten([{ name: 'g', displayName: 'g', permissions: [] }]);
export const featureKey: string = FeatureManagementComponents.FeatureManagement;
export const settingsKey: string = SettingManagementComponents.SettingManagement;
export const tenantPolicy: string = TenantManagementPolicyNames.TenantsManageConnectionStrings;
export const saasPageIsTyped: IsAny<typeof SaasTenantsPage> extends false ? true : never = true;
export const saasOptions: SaasConfigOptions = {
  entityPropContributors: {
    [SaasComponents.Tenants]: [props => props.addTail(EntityProp.create<SaasTenantDto>({
      name: 'activationState', type: PropType.Number, valueResolver: data => data.record.activationState,
    }))],
  },
};
export const saasRoutes = createSaasRoutes(saasOptions);
export const saasConfig = provideSaasConfig();
export const saasPolicy: string = SaasPolicyNames.TenantsManageConnectionStrings;
export const saasActivation: SaasTenantDto['activationState'] = TenantActivationState.Active;
export const saasList = () => createInjector([]).get(SaasTenantService).getList({ activationState: saasActivation });
export const textTemplatePagesAreTyped: [IsAny<typeof AbpTextTemplatesPage>, IsAny<typeof AbpTemplateContentsPage>, IsAny<typeof AbpInlineTemplateContentPage>] = [false, false, false];
export const textTemplateOptions: TextTemplateManagementConfigOptions = {
  entityPropContributors: {
    [TextTemplateManagementComponents.TextTemplates]: [props => props.addTail(EntityProp.create<TemplateDefinitionDto>({ name: 'renderEngine', type: PropType.String }))],
  },
};
export const textTemplateRoutes = createTextTemplateManagementRoutes(textTemplateOptions);
export const textTemplateConfig = provideTextTemplateManagementConfig();
export const textTemplateFeature = TEXT_TEMPLATE_MANAGEMENT_FEATURES;
export const textTemplateContent = () => createInjector([]).get(TemplateContentService).get({ templateName: 'Example' });
export const changed = changedFeatures(flattenFeatures([{ name: 'g', displayName: 'g', features: [] }]));
export const settingTabs = createInjector([]).get(SettingTabsService).visible.value;

// A route's `meta.tenantBoxVisible` comes from `account-core`'s module augmentation, so
// this only compiles if the published declarations carry it.
export const hidesTenantBox: boolean = modules[1]?.children?.[4]?.meta?.tenantBoxVisible ?? true;

type UserIsTyped = IdentityUserDto['userName'];
type ProfileIsTyped = ProfileDto['userName'];
type TenantIsTyped = TenantDto['name'];
type FeatureIsTyped = FeatureDto['displayName'];
type EmailIsTyped = EmailSettingsDto['smtpHost'];
export const dtos: [UserIsTyped, ProfileIsTyped, TenantIsTyped, FeatureIsTyped, EmailIsTyped] = [
  undefined,
  undefined,
  undefined,
  undefined,
  undefined,
];

const form = useAbpForm({ userName: { value: '', validators: [Validators.required()] } });
export const userName: string = form.controls.userName.value;
export const wasRejected: boolean = form.invalid;

// What a generated `policy-names.ts` asks an application to do, and what it buys: with
// the union merged in, a permission name the backend never declared stops compiling.
declare module '@lsw-abpvue/core' {
  interface AbpKnownPolicyName {
    'AbpIdentity.Users': true;
  }
}

const permission = createInjector([]).get(PermissionService);
export const openIddictPagesAreTyped: [IsAny<typeof AbpApplicationsPage>, IsAny<typeof AbpScopesPage>] = [false, false];
export const openIddictOptions: OpenIddictProConfigOptions = {
  entityPropContributors: {
    [OpenIddictProComponents.Applications]: [props => props.addTail(EntityProp.create<ApplicationDto>({ name: 'clientUri', type: PropType.String }))],
  },
};
export const openIddictRoutes = createOpenIddictProRoutes(openIddictOptions);
export const openIddictConfig = provideOpenIddictProConfig();
export const openIddictProtocolChoices = defaultApplicationsTypeList.map(option => option.value);
export const openIddictNativeUri = defaultUriPattern.test('com.example:/callback');
export const openIddictText = hashSetParser(['one', 'two']);
export const openIddictApis = [createInjector([]).get(ApplicationService).apiName, createInjector([]).get(ScopeService).apiName];
export const languagesPageIsTyped: IsAny<typeof AbpLanguagesPage> extends false ? true : never = true;
export const languageOptions: LanguageManagementConfigOptions = {
  entityActionContributors: {
    [LanguageManagementComponents.Languages]: [actions => actions.addTail(EntityAction.create<LanguageDto>({ text: 'AbpUi::Refresh', action: data => data.record.cultureName }))],
  },
};
export const languageRoutes = createLanguageManagementRoutes(languageOptions);
export const languageConfig = provideLanguageManagementConfig();
export const languageFeatures: boolean = createInjector([]).get(LANGUAGE_MANAGEMENT_FEATURES).value.enable;
export const languageApi: string = createInjector([]).get(LanguageService).apiName;
export const languageTextApi: string = createInjector([]).get(LanguageTextService).apiName;

export const declaredNameCompiles: boolean = permission.isGranted('AbpIdentity.Users');
export const expressionCompiles: boolean = permission.isGranted('AbpIdentity.Users || Whatever');
export const runtimeStringCompiles: boolean = permission.isGranted(userName);
// @ts-expect-error -- no module declares this one, which is the whole point.
export const misspelledDoesNot: boolean = permission.isGranted('AbpIdentity.Userz');
TS

cat > file-management-consumer.ts <<'TS'
import { EntityAction } from '@lsw-abpvue/components';
import { createFileManagementRoutes, FILE_MANAGEMENT_WORKSPACE, FileManagementComponents, type FileManagementConfigOptions } from '@lsw-abpvue/file-management';
import { FILE_MANAGEMENT_FEATURES, provideFileManagementConfig, withFileUploadOptions } from '@lsw-abpvue/file-management/config';
import { DirectoryDescriptorService, FileDescriptorService, type DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';
import { AbpExtensibleTable, AbpPropCell } from '@lsw-abpvue/components';
type FileTableSlots = NonNullable<Parameters<typeof AbpExtensibleTable<DirectoryContentDto>>[1]>['slots'];
export const renderFileContent = ({ rows }: Parameters<NonNullable<FileTableSlots['content']>>[0]): string => rows[0]?.record.name ?? '';
export const filePropCell = AbpPropCell<DirectoryContentDto>;
import { AbpResourcePermissionManagement } from '@lsw-abpvue/permission-management';
const options: FileManagementConfigOptions = {
  entityActionContributors: {
    [FileManagementComponents.FolderContent]: [actions => {
      actions.addTail(new EntityAction<DirectoryContentDto>({ text: 'FileManagement::Download', action: data => data.getInjected(FILE_MANAGEMENT_WORKSPACE).open(data.record) }));
    }],
  },
};
export const fileManagementConsumer = [createFileManagementRoutes(options), provideFileManagementConfig(withFileUploadOptions({ allowedFileTypes: ['.pdf'], maxNumberOfFiles: 3 })), FILE_MANAGEMENT_FEATURES, FILE_MANAGEMENT_WORKSPACE, DirectoryDescriptorService, FileDescriptorService, AbpResourcePermissionManagement];
TS

cat > cms-kit-pro-consumer.ts <<'TS'
import { createCmsKitProAdminRoutes, CmsKitProAdminComponents, CMS_KIT_PRO_PAGE, type CmsKitProAdminConfigOptions } from '@lsw-abpvue/cms-kit-pro';
import { provideCmsKitProAdminConfig, CMS_KIT_PRO_FEATURES } from '@lsw-abpvue/cms-kit-pro/config';
import { PollAdminService, createPollDtoValidators } from '@lsw-abpvue/cms-kit-pro/proxy';
import { EntityAction } from '@lsw-abpvue/components';
const options: CmsKitProAdminConfigOptions = { entityActionContributors: { [CmsKitProAdminComponents.PollList]: [actions => actions.addTail(new EntityAction({ text: 'CmsKit::ShowResults', action: data => data.getInjected(CMS_KIT_PRO_PAGE).execute('results', data.record) }))] } };
export const cmsConsumer = [createCmsKitProAdminRoutes(options), provideCmsKitProAdminConfig(), CMS_KIT_PRO_FEATURES, PollAdminService, createPollDtoValidators];
TS

cat > events-consumer.ts <<'TS'
import { EventBusService, type Injector } from '@lsw-abpvue/core';
import { SaasEvents } from '@lsw-abpvue/saas/config';

export { SaasEvents };

export function observeSaasChanges(injector: Injector): string[] {
  const seen: string[] = [];
  const bus = injector.get(EventBusService);
  bus.on(SaasEvents.TenantsChanged, payload => { seen.push(payload.reason); });
  bus.on(SaasEvents.EditionsChanged, payload => { seen.push(payload.reason); });
  return seen;
}
TS

if [ -n "${ABPVUE_CONSUMER_FIXTURES:-}" ]; then
cp "${ABPVUE_CONSUMER_FIXTURES}/pro-consumer-contract.ts" ./pro-consumer-contract.ts
cp "${ABPVUE_CONSUMER_FIXTURES}/ProConsumerTable.vue" ./ProConsumerTable.vue
cp "$root/e2e/fixtures/application-configuration.json" ./configuration.json

fi

cat > tsconfig.json <<'JSON'
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "types": []
  },
  "include": ["*.ts", "*.vue"]
}
JSON

echo "Installing"
pnpm add --silent ./*.tgz >/dev/null

copies="$(find node_modules/.pnpm -maxdepth 4 -type d -path '*/node_modules/@lsw-abpvue/*' | sed 's#.*/@lsw-abpvue/##' | sort | uniq -c)"
echo "Physical copies under .pnpm:"
echo "$copies" | sed 's/^/  /'

if echo "$copies" | awk '{ if ($1 != 1) exit 1 }'; then
  echo "  one copy of each"
else
  echo "A package is installed more than once; DI tokens would stop matching." >&2
  exit 1
fi

echo "Type-checking the consumer with the workspace TypeScript"
"$root/node_modules/.bin/vue-tsc" -p tsconfig.json

echo "Checking packed SaaS token identity and event delivery"
"$root/node_modules/typescript/bin/tsc" --ignoreConfig events-consumer.ts \
  --strict --exactOptionalPropertyTypes --skipLibCheck --target es2022 \
  --module esnext --moduleResolution bundler --outDir .runtime
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { templateRoot } from '@lsw-abpvue/cli';
import { ConfigStateService, createInjector, EventBusService } from '@lsw-abpvue/core';
import { ExtensionsService } from '@lsw-abpvue/components';
import { defaultUriPattern, hashSetParser } from '@lsw-abpvue/openiddict-pro';
import { ApplicationService, ScopeService } from '@lsw-abpvue/openiddict-pro/proxy';
import { SaasEvents } from '@lsw-abpvue/saas/config';
import { SaasEvents as consumerEvents, observeSaasChanges } from './.runtime/events-consumer.js';
import { LanguageService, LanguageTextService } from '@lsw-abpvue/language-management/proxy';
import { LANGUAGE_MANAGEMENT_FEATURES } from '@lsw-abpvue/language-management/config';
import { TemplateContentService, TemplateDefinitionService } from '@lsw-abpvue/text-template-management/proxy';
import { TEXT_TEMPLATE_MANAGEMENT_FEATURES as commonFeature } from '@lsw-abpvue/text-template-management/common';
import { TEXT_TEMPLATE_MANAGEMENT_FEATURES as configFeature } from '@lsw-abpvue/text-template-management/config';
import { textTemplateManagementExtensionsResolver, TextTemplateManagementComponents } from '@lsw-abpvue/text-template-management';
import { FILE_MANAGEMENT_FEATURES as fileCommonFeatures } from '@lsw-abpvue/file-management/common';
import { FILE_MANAGEMENT_FEATURES as fileConfigFeatures } from '@lsw-abpvue/file-management/config';
import { FileManagementComponents } from '@lsw-abpvue/file-management';
import { CMS_KIT_PRO_FEATURES as cmsCommonFeatures } from '@lsw-abpvue/cms-kit-pro/common';
import { CMS_KIT_PRO_FEATURES as cmsConfigFeatures } from '@lsw-abpvue/cms-kit-pro/config';
import { GdprRequestService } from '@lsw-abpvue/gdpr/proxy';
import { CookieConsentService } from '@lsw-abpvue/gdpr/config';
import { ConversationService as ChatConversationService } from '@lsw-abpvue/chat/proxy';

assert.equal(fileCommonFeatures, fileConfigFeatures);
assert.equal(cmsCommonFeatures, cmsConfigFeatures);
assert.ok(import.meta.resolve('@lsw-abpvue/cms-kit-pro/style.css').endsWith('/dist/style.css'));
assert.equal(FileManagementComponents.FolderContent, 'FileManagement.FolderContentComponent');
assert.ok(import.meta.resolve('@lsw-abpvue/file-management/style.css').endsWith('/dist/style.css'));
const fileStyles = await readFile(new URL(import.meta.resolve('@lsw-abpvue/file-management/style.css')), 'utf8');
assert.match(fileStyles, /\.abp-file-workspace\s+\.abp-grid-actions-toggle\s*\{/);
assert.ok(import.meta.resolve('@lsw-abpvue/permission-management/style.css').endsWith('/dist/style.css'));
assert.ok(import.meta.resolve('@lsw-abpvue/chat/style.css').endsWith('/dist/style.css'));
for (const name of ['identity-pro', 'saas', 'audit-logging', 'openiddict-pro']) {
  const css = await readFile(new URL(import.meta.resolve(`@lsw-abpvue/${name}/style.css`)), 'utf8');
  assert.ok(css.includes('[data-v-'), `Missing published component styles for ${name}.`);
}
for (const culture of ['en', 'zh-Hans', 'zh-Hant', 'ar']) {
  const resource = JSON.parse(await readFile(join(templateRoot('localization'), 'chat', `${culture}.json`), 'utf8'));
  assert.equal(resource.culture, culture);
  assert.ok(resource.texts['ChatUi:Retry']);
  const files = JSON.parse(await readFile(join(templateRoot('localization'), 'file-management', `${culture}.json`), 'utf8'));
  assert.equal(files.culture, culture);
  assert.ok(files.texts['FileManagementUi:GridView']);
}

assert.equal(consumerEvents.TenantsChanged, SaasEvents.TenantsChanged);
assert.equal(consumerEvents.EditionsChanged, SaasEvents.EditionsChanged);
const injector = createInjector([]);
assert.equal(defaultUriPattern.test('com.example:/callback'), true);
assert.equal(hashSetParser(['one', 'two']), 'one\ntwo');
assert.equal(injector.get(ApplicationService).apiName, 'OpenIddictPro');
assert.equal(injector.get(ScopeService).apiName, 'OpenIddictPro');
assert.equal(injector.get(LanguageService).apiName, 'LanguageManagement');
assert.equal(injector.get(LanguageTextService).apiName, 'LanguageManagement');
assert.equal(injector.get(LANGUAGE_MANAGEMENT_FEATURES).value.enable, true);
assert.equal(commonFeature, configFeature);
assert.equal(injector.get(commonFeature).value.enable, true);
assert.equal(injector.get(TemplateContentService).apiName, 'TextTemplateManagement');
assert.equal(injector.get(TemplateDefinitionService).apiName, 'TextTemplateManagement');
assert.equal(injector.get(GdprRequestService).apiName, 'Gdpr');
assert.equal(injector.get(ChatConversationService).apiName, 'Chat');
assert.notEqual(injector.get(CookieConsentService), createInjector([]).get(CookieConsentService));
const config = injector.get(ConfigStateService);
config.setState({
  ...config.snapshot(),
  objectExtensions: { modules: { TextTemplateManagement: { entities: {
    TextDefinition: { properties: { ConsumerTag: {
      type: 'System.String', typeSimple: 'string', ui: { onTable: { isVisible: true } },
    } } },
  } } } },
});
injector.runInContext(textTemplateManagementExtensionsResolver);
assert.equal(injector.get(ExtensionsService).entityProps.get(TextTemplateManagementComponents.TextTemplates)
  .props.toArray().some(prop => prop.name === 'ConsumerTag' && prop.isExtra), true);
const seen = observeSaasChanges(injector);
const bus = injector.get(EventBusService);
const context = { userId: 'consumer-user', tenantId: null };
bus.emit(SaasEvents.TenantsChanged, { context, reason: 'created' });
bus.emit(SaasEvents.EditionsChanged, { context, reason: 'updated' });
assert.deepEqual(seen, ['created', 'updated']);
injector.destroy();
JS

if [ -n "${ABPVUE_CONSUMER_FIXTURES:-}" ]; then
echo "Running the packed commercial contributor and DI contracts"
"$root/node_modules/typescript/bin/tsc" --ignoreConfig pro-consumer-contract.ts \
  --strict --exactOptionalPropertyTypes --skipLibCheck --target es2022 \
  --module esnext --moduleResolution bundler --outDir .runtime
node --input-type=module <<'JS'
import { readFileSync } from 'node:fs';
import { verifyCommercialConsumer } from './.runtime/pro-consumer-contract.js';
verifyCommercialConsumer(JSON.parse(readFileSync('./configuration.json', 'utf8')));
JS
fi
echo "OK"
