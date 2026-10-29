import {
  ExtensionsService,
  getObjectExtensionEntities,
  mapEntitiesToContributors,
  mergeWithDefaultActions,
  mergeWithDefaultProps,
} from '@lsw-abpvue/components';
import { getCurrentInjector, inject } from '@lsw-abpvue/core';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import * as defaults from '../defaults/extensions.js';
import {
  CMS_KIT_PRO_ENTITY_ACTION_CONTRIBUTORS,
  CMS_KIT_PRO_ENTITY_PROP_CONTRIBUTORS,
  CMS_KIT_PRO_TOOLBAR_ACTION_CONTRIBUTORS,
  CMS_KIT_PRO_CREATE_FORM_PROP_CONTRIBUTORS,
  CMS_KIT_PRO_EDIT_FORM_PROP_CONTRIBUTORS,
  type CmsKitProAdminRecords,
  type CmsKitProAdminFormRecords,
} from '../tokens/extensions.token.js';

export function cmsKitProAdminExtensionsResolver(): void {
  const current = getCurrentInjector();
  if (!current) return;
  const injector = current;
  const extensions = inject(ExtensionsService);
  const optional = { optional: true } as const;
  const actions = inject(CMS_KIT_PRO_ENTITY_ACTION_CONTRIBUTORS, optional) ?? {};
  const props = inject(CMS_KIT_PRO_ENTITY_PROP_CONTRIBUTORS, optional) ?? {};
  const toolbar = inject(CMS_KIT_PRO_TOOLBAR_ACTION_CONTRIBUTORS, optional) ?? {};
  const create = inject(CMS_KIT_PRO_CREATE_FORM_PROP_CONTRIBUTORS, optional) ?? {};
  const edit = inject(CMS_KIT_PRO_EDIT_FORM_PROP_CONTRIBUTORS, optional) ?? {};
  const entities = getObjectExtensionEntities(injector, 'CmsKitPro');
  function list<K extends keyof CmsKitProAdminRecords>(key: K, entity = '') {
    const extra = mapEntitiesToContributors<CmsKitProAdminRecords[K]>(
      injector,
      { [key]: entities[entity] },
      'CmsKit',
    );
    mergeWithDefaultActions(
      extensions.entityActions,
      { [key]: defaults.DEFAULT_CMS_KIT_PRO_ADMIN_ENTITY_ACTIONS[key] },
      { [key]: actions[key] ?? [] },
    );
    mergeWithDefaultActions(
      extensions.toolbarActions,
      { [key]: defaults.DEFAULT_CMS_KIT_PRO_ADMIN_TOOLBAR_ACTIONS[key] },
      { [key]: toolbar[key] ?? [] },
    );
    mergeWithDefaultProps(
      extensions.entityProps,
      { [key]: defaults.DEFAULT_CMS_KIT_PRO_ADMIN_ENTITY_PROPS[key] },
      extra.prop,
      { [key]: props[key] ?? [] },
    );
  }
  function form<K extends keyof CmsKitProAdminFormRecords>(key: K, entity: string) {
    const extra = mapEntitiesToContributors<CmsKitProAdminFormRecords[K]>(
      injector,
      { [key]: entities[entity] },
      'CmsKit',
    );
    mergeWithDefaultProps(
      extensions.createFormProps,
      { [key]: defaults.DEFAULT_CMS_KIT_PRO_ADMIN_CREATE_FORM_PROPS[key] },
      extra.createForm,
      { [key]: create[key] ?? [] },
    );
    mergeWithDefaultProps(
      extensions.editFormProps,
      { [key]: defaults.DEFAULT_CMS_KIT_PRO_ADMIN_EDIT_FORM_PROPS[key] },
      extra.editForm,
      { [key]: edit[key] ?? [] },
    );
  }
  list(Keys.NewsletterRecordList, 'NewsletterRecord');
  list(Keys.PollList, 'Poll');
  list(Keys.FaqSectionList, 'FaqSection');
  list(Keys.FaqQuestionList, 'FaqQuestion');
  list(Keys.PageFeedbackList);
  list(Keys.ShortenedUrlList);
  form(Keys.PollModal, 'Poll');
  form(Keys.FaqSectionModal, 'FaqSection');
  form(Keys.FaqQuestionModal, 'FaqQuestion');
  form(Keys.ShortenedUrlModal, 'ShortenedUrl');
}
