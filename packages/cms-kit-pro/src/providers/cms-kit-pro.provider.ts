import type { ProviderInput } from '@lsw-abpvue/core';
import {
  CMS_KIT_PRO_ENTITY_ACTION_CONTRIBUTORS,
  CMS_KIT_PRO_ENTITY_PROP_CONTRIBUTORS,
  CMS_KIT_PRO_TOOLBAR_ACTION_CONTRIBUTORS,
  CMS_KIT_PRO_CREATE_FORM_PROP_CONTRIBUTORS,
  CMS_KIT_PRO_EDIT_FORM_PROP_CONTRIBUTORS,
  type CmsKitProAdminConfigOptions,
} from '../tokens/extensions.token.js';

/** Registers the five CMS Pro extension contributor families. */
export function provideCmsKitProAdmin(options: CmsKitProAdminConfigOptions = {}): ProviderInput[] {
  return [
    {
      provide: CMS_KIT_PRO_ENTITY_ACTION_CONTRIBUTORS,
      useValue: options.entityActionContributors ?? {},
    },
    {
      provide: CMS_KIT_PRO_ENTITY_PROP_CONTRIBUTORS,
      useValue: options.entityPropContributors ?? {},
    },
    {
      provide: CMS_KIT_PRO_TOOLBAR_ACTION_CONTRIBUTORS,
      useValue: options.toolbarActionContributors ?? {},
    },
    {
      provide: CMS_KIT_PRO_CREATE_FORM_PROP_CONTRIBUTORS,
      useValue: options.createFormPropContributors ?? {},
    },
    {
      provide: CMS_KIT_PRO_EDIT_FORM_PROP_CONTRIBUTORS,
      useValue: options.editFormPropContributors ?? {},
    },
  ];
}
