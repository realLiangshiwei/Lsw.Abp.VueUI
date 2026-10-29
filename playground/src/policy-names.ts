import type { FileManagementPolicyName } from '@lsw-abpvue/file-management/config';
import type { CmsKitProAdminPolicyName } from '@lsw-abpvue/cms-kit-pro/config';
import type { AbpPolicyName } from '@lsw-abpvue/core';
import type { IdentityProPolicyName } from '@lsw-abpvue/identity-pro/config';
import type { AuditLoggingPolicyName } from '@lsw-abpvue/audit-logging/config';
import type { LanguageManagementPolicyName } from '@lsw-abpvue/language-management/config';
import type { TextTemplateManagementPolicyName } from '@lsw-abpvue/text-template-management/config';
import type { OpenIddictProPolicyName } from '@lsw-abpvue/openiddict-pro/config';
import type { AbpIdentityPolicyName } from './proxy/policy-names.js';

/**
 * What a generated `policy-names.ts` is for: merging the union into core closes the set
 * of names `isGranted` will accept, so a misspelled permission stops compiling instead of
 * quietly answering no. An application that skips this keeps working exactly as before.
 */
declare module '@lsw-abpvue/core' {
  interface AbpKnownPolicyName extends Record<
    | AbpIdentityPolicyName
    | IdentityProPolicyName
    | AuditLoggingPolicyName
    | LanguageManagementPolicyName
    | TextTemplateManagementPolicyName
    | OpenIddictProPolicyName
    | FileManagementPolicyName
    | CmsKitProAdminPolicyName,
    true
  > {}
}

type Assert<T extends true> = T;

/** A name the backend declares is still accepted... */
export type DeclaredNameIsAccepted = Assert<
  'AbpIdentity.Users' extends AbpPolicyName<'AbpIdentity.Users'> ? true : false
>;

/** ...and one it does not declare is not. */
export type MisspelledNameIsRejected = Assert<
  'AbpIdentity.Userz' extends AbpPolicyName<'AbpIdentity.Userz'> ? false : true
>;

/** A policy read at runtime is not a literal, and still goes through. */
export type RuntimePolicyStillPasses = Assert<string extends AbpPolicyName<string> ? true : false>;
