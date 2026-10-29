import { defineToken } from '@lsw-abpvue/core';
import type {
  EntityActionContributorCallback,
  EntityPropContributorCallback,
  ToolbarActionContributorCallback,
  FormPropContributorCallback,
} from '@lsw-abpvue/components';
import type {
  FaqSectionWithQuestionCountDto,
  FaqQuestionDto,
  NewsletterRecordDto,
  PageFeedbackDto,
  PollDto,
  ShortenedUrlDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import type { CmsKitProAdminComponents as Keys } from '../enums/components.js';

export interface CmsKitProAdminRecords {
  [Keys.FaqSectionList]: FaqSectionWithQuestionCountDto;
  [Keys.FaqQuestionList]: FaqQuestionDto;
  [Keys.NewsletterRecordList]: NewsletterRecordDto;
  [Keys.PageFeedbackList]: PageFeedbackDto;
  [Keys.PollList]: PollDto;
  [Keys.ShortenedUrlList]: ShortenedUrlDto;
}
export interface CmsKitProAdminFormRecords {
  [Keys.FaqSectionModal]: FaqSectionWithQuestionCountDto;
  [Keys.FaqQuestionModal]: FaqQuestionDto;
  [Keys.PollModal]: PollDto;
  [Keys.ShortenedUrlModal]: ShortenedUrlDto;
}
export type CmsKitProAdminEntityActionContributors = {
  [K in keyof CmsKitProAdminRecords]?:
    EntityActionContributorCallback<CmsKitProAdminRecords[K]>[] | undefined;
};
export type CmsKitProAdminEntityPropContributors = {
  [K in keyof CmsKitProAdminRecords]?:
    EntityPropContributorCallback<CmsKitProAdminRecords[K]>[] | undefined;
};
export type CmsKitProAdminToolbarActionContributors = {
  [K in keyof CmsKitProAdminRecords]?:
    ToolbarActionContributorCallback<readonly CmsKitProAdminRecords[K][]>[] | undefined;
};
export type CmsKitProAdminFormPropContributors = {
  [K in keyof CmsKitProAdminFormRecords]?:
    FormPropContributorCallback<CmsKitProAdminFormRecords[K]>[] | undefined;
};
/** Contributions to the official CMS Kit Pro component keys. */
export interface CmsKitProAdminConfigOptions {
  entityActionContributors?: CmsKitProAdminEntityActionContributors | undefined;
  entityPropContributors?: CmsKitProAdminEntityPropContributors | undefined;
  toolbarActionContributors?: CmsKitProAdminToolbarActionContributors | undefined;
  createFormPropContributors?: CmsKitProAdminFormPropContributors | undefined;
  editFormPropContributors?: CmsKitProAdminFormPropContributors | undefined;
}
export const CMS_KIT_PRO_ENTITY_ACTION_CONTRIBUTORS =
  defineToken<CmsKitProAdminEntityActionContributors>('CMS_KIT_PRO_ENTITY_ACTION_CONTRIBUTORS');
export const CMS_KIT_PRO_ENTITY_PROP_CONTRIBUTORS =
  defineToken<CmsKitProAdminEntityPropContributors>('CMS_KIT_PRO_ENTITY_PROP_CONTRIBUTORS');
export const CMS_KIT_PRO_TOOLBAR_ACTION_CONTRIBUTORS =
  defineToken<CmsKitProAdminToolbarActionContributors>('CMS_KIT_PRO_TOOLBAR_ACTION_CONTRIBUTORS');
export const CMS_KIT_PRO_CREATE_FORM_PROP_CONTRIBUTORS =
  defineToken<CmsKitProAdminFormPropContributors>('CMS_KIT_PRO_CREATE_FORM_PROP_CONTRIBUTORS');
export const CMS_KIT_PRO_EDIT_FORM_PROP_CONTRIBUTORS =
  defineToken<CmsKitProAdminFormPropContributors>('CMS_KIT_PRO_EDIT_FORM_PROP_CONTRIBUTORS');
export type CmsKitProCommand =
  | 'create'
  | 'edit'
  | 'delete'
  | 'details'
  | 'preferences'
  | 'import'
  | 'export'
  | 'questions'
  | 'up'
  | 'down'
  | 'results'
  | 'settings';
/** Commands exposed to list and toolbar contributors. */
export interface CmsKitProPageCommands {
  execute(command: CmsKitProCommand, record?: { id?: string | undefined }): void;
}
export const CMS_KIT_PRO_PAGE = defineToken<CmsKitProPageCommands>('CMS_KIT_PRO_PAGE');
