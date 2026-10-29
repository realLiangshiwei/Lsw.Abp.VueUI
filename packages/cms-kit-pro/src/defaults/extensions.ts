import { ConfigStateService } from '@lsw-abpvue/core';
import { formatCmsDate } from '../utils/format.js';
import AbpCmsCell from '../components/AbpCmsCell.vue';
import { defineAsyncComponent, markRaw } from 'vue';
import {
  EntityAction,
  EntityProp,
  FormProp,
  PropType,
  ToolbarAction,
  type EntityActionOptions,
  type EntityPropOptions,
  type PropData,
  type FormPropOptions,
  type ToolbarActionOptions,
} from '@lsw-abpvue/components';
import { CmsKitProAdminPolicyNames as Policy } from '@lsw-abpvue/cms-kit-pro/common';
import type {
  FaqQuestionDto,
  FaqSectionWithQuestionCountDto,
  NewsletterRecordDto,
  PageFeedbackDto,
  PollDto,
  ShortenedUrlDto,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import {
  createFaqSectionDtoValidators,
  createFaqQuestionDtoValidators,
  createPollDtoValidators,
  createShortenedUrlDtoValidators,
  updateShortenedUrlDtoValidators,
} from '@lsw-abpvue/cms-kit-pro/proxy';
import { Validators, type AbpValidator } from '@lsw-abpvue/theme-shared';
import type {
  CmsKitProAdminRecords,
  CmsKitProAdminFormRecords,
} from '../tokens/extensions.token.js';
import { CmsKitProAdminComponents as Keys } from '../enums/components.js';
import { CMS_KIT_PRO_PAGE, type CmsKitProCommand } from '../tokens/extensions.token.js';
import { CMS_KIT_PRO_FORM_OPTIONS } from '../tokens/form-options.token.js';

function formProps<R>(
  fields: FormPropOptions<R>[],
  rules: Record<string, readonly AbpValidator[] | undefined>,
) {
  return FormProp.createMany<R>(
    fields.map(prop => ({
      ...prop,
      validators: data => [...(rules[prop.name] ?? prop.validators?.(data) ?? [])],
    })),
  );
}
function action<R>(
  command: CmsKitProCommand,
  text: string,
  permission?: string,
  displayText?: string,
): EntityActionOptions<R> {
  return {
    text: text.includes('::') ? text : `CmsKit::${text}`,
    displayText,
    permission,
    action: data =>
      data
        .getInjected(CMS_KIT_PRO_PAGE)
        .execute(command, data.record as { id?: string | undefined }),
  };
}
function toolbar<R>(
  command: CmsKitProCommand,
  text: string,
  permission?: string,
  displayText?: string,
): ToolbarActionOptions<readonly R[]> {
  return {
    text: `CmsKit::${text}`,
    displayText,
    permission,
    icon:
      command === 'create'
        ? 'bi bi-plus-lg'
        : command === 'import'
          ? 'bi bi-upload'
          : command === 'export'
            ? 'bi bi-download'
            : 'bi bi-sliders',
    btnClass:
      command === 'export' || command === 'settings' ? 'abp-cms-secondary-action' : undefined,
    action: data => data.getInjected(CMS_KIT_PRO_PAGE).execute(command),
  };
}
function column<R extends object>(
  name: string,
  text: string,
  type: (typeof PropType)[keyof typeof PropType] = PropType.String,
  sortable = true,
): EntityPropOptions<R> {
  return {
    name,
    displayName: text.includes('::') ? text : `CmsKit::${text}`,
    type,
    sortable,
    component: markRaw(AbpCmsCell),
    columnWidth:
      type === PropType.DateTime
        ? 170
        : type === PropType.Boolean
          ? 110
          : type === PropType.Number
            ? 90
            : undefined,
    ...(type === PropType.DateTime
      ? {
          valueResolver: (data: PropData<R>) => {
            const value: unknown = Reflect.get(data.record, name);
            return formatCmsDate(
              typeof value === 'string' ? value : undefined,
              data.getInjected(ConfigStateService).snapshot().localization.currentCulture
                .cultureName,
            );
          },
        }
      : {}),
  };
}
function field<R>(
  name: string,
  text: string,
  type: (typeof PropType)[keyof typeof PropType] = PropType.String,
  required = false,
): FormPropOptions<R> {
  return {
    name,
    displayName: text.includes('::') ? text : `CmsKit::${text}`,
    type,
    validators: () => (required ? [Validators.required()] : []),
  };
}

const NewsletterRecordList = {
  props: EntityProp.createMany<NewsletterRecordDto>([
    {
      ...column('emailAddress', 'EmailAddress', PropType.Email, false),
      action: data => data.getInjected(CMS_KIT_PRO_PAGE).execute('details', data.record),
    },
    {
      ...column('preferences', 'Preference', PropType.String, false),
      valueResolver: data => data.record.preferences?.join(', ') ?? '',
    },
    column('creationTime', 'CreationTime', PropType.DateTime, false),
  ]),
  actions: EntityAction.createMany<NewsletterRecordDto>([
    action('details', 'Details'),
    action(
      'preferences',
      'EditPreferences',
      Policy.NewslettersEditPreferences,
      '::CmsKitProUi:EditPreferences',
    ),
  ]),
  toolbar: ToolbarAction.createMany<readonly NewsletterRecordDto[]>([
    toolbar('import', 'Import', Policy.NewslettersImport, '::CmsKitProUi:Import'),
    toolbar('export', 'ExportCSV', Policy.Newsletters),
  ]),
};

const PollList = {
  props: EntityProp.createMany<PollDto>([
    column('name', 'Name', PropType.String),
    column('question', 'Question', PropType.String),
    column('code', '::CmsKitProUi:Code', PropType.String),
    column('voteCount', 'VoteCount', PropType.Number),
    column('startDate', 'StartDate', PropType.DateTime),
    column('endDate', 'EndDate', PropType.DateTime),
  ]),
  actions: EntityAction.createMany<PollDto>([
    action('edit', 'Edit', Policy.PollsUpdate),
    action('results', 'ShowResults', Policy.Polls),
    action('delete', 'Delete', Policy.PollsDelete),
  ]),
  toolbar: ToolbarAction.createMany<readonly PollDto[]>([
    toolbar('create', 'NewPoll', Policy.PollsCreate),
  ]),
};

const FaqSectionList = {
  props: EntityProp.createMany<FaqSectionWithQuestionCountDto>([
    {
      ...column('name', '::CmsKitProUi:SectionName', PropType.String),
      action: data => data.getInjected(CMS_KIT_PRO_PAGE).execute('questions', data.record),
    },
    column('groupName', '::CmsKitProUi:GroupName', PropType.String),
    column('questionCount', '::CmsKitProUi:QuestionCount', PropType.Number, false),
    column('order', '::CmsKitProUi:Order', PropType.Number),
    column('creationTime', 'CreationTime', PropType.DateTime),
  ]),
  actions: EntityAction.createMany<FaqSectionWithQuestionCountDto>([
    action('questions', 'ManageQuestions', Policy.Faqs, '::CmsKitProUi:ManageQuestions'),
    action('edit', 'EditSection', Policy.FaqsUpdate, '::CmsKitProUi:EditSection'),
    action('delete', 'Delete', Policy.FaqsDelete),
  ]),
  toolbar: ToolbarAction.createMany<readonly FaqSectionWithQuestionCountDto[]>([
    toolbar('create', 'CreateSection', Policy.FaqsCreate, '::CmsKitProUi:CreateSection'),
  ]),
};

const FaqQuestionList = {
  props: EntityProp.createMany<FaqQuestionDto>([
    column('title', 'Question', PropType.String),
    {
      ...column('text', '::CmsKitProUi:QuestionText', PropType.String, false),
      valueResolver: data =>
        (data.record.text ?? '')
          .replace(/<[^>]*>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 160),
    },
    column('order', '::CmsKitProUi:Order', PropType.Number),
    column('creationTime', 'CreationTime', PropType.DateTime),
  ]),
  actions: EntityAction.createMany<FaqQuestionDto>([
    action('edit', 'EditQuestion', Policy.FaqsUpdate, '::CmsKitProUi:EditQuestion'),
    action('up', 'MoveUp', Policy.FaqsUpdate, '::CmsKitProUi:MoveUp'),
    action('down', 'MoveDown', Policy.FaqsUpdate, '::CmsKitProUi:MoveDown'),
    action('delete', 'Delete', Policy.FaqsDelete),
  ]),
  toolbar: ToolbarAction.createMany<readonly FaqQuestionDto[]>([
    toolbar('create', 'CreateNewQuestion', Policy.FaqsCreate, '::CmsKitProUi:CreateNewQuestion'),
  ]),
};

const PageFeedbackList = {
  props: EntityProp.createMany<PageFeedbackDto>([
    column('entityId', 'EntityId', PropType.String),
    column('url', 'Url', PropType.String, false),
    column('entityType', 'EntityType', PropType.String),
    column('isUseful', 'IsUseful', PropType.Boolean),
    column('isHandled', 'IsHandled', PropType.Boolean),
    column('userNote', '::CmsKitProUi:UserNote', PropType.String, false),
    column('adminNote', '::CmsKitProUi:AdminNote', PropType.String, false),
    column('creationTime', 'CreationTime', PropType.DateTime),
  ]),
  actions: EntityAction.createMany<PageFeedbackDto>([
    action('details', 'Details', Policy.PageFeedbacks),
    action('edit', 'Edit', Policy.PageFeedbacksUpdate),
    action('delete', 'Delete', Policy.PageFeedbacksDelete),
  ]),
  toolbar: ToolbarAction.createMany<readonly PageFeedbackDto[]>([
    toolbar('export', 'ExportExcel', Policy.PageFeedbacksExport),
    toolbar('settings', 'MailSettings', Policy.PageFeedbacksSettings),
  ]),
};

const ShortenedUrlList = {
  props: EntityProp.createMany<ShortenedUrlDto>([
    column('source', 'Source', PropType.String),
    column('target', 'Target', PropType.String),
    column('isRegex', '::CmsKitProUi:MatchMode', PropType.Boolean, false),
    column('creationTime', 'CreationTime', PropType.DateTime),
  ]),
  actions: EntityAction.createMany<ShortenedUrlDto>([
    action('edit', 'Edit', Policy.UrlShortingUpdate),
    action('delete', 'Delete', Policy.UrlShortingDelete),
  ]),
  toolbar: ToolbarAction.createMany<readonly ShortenedUrlDto[]>([
    toolbar('create', 'ForwardaUrl', Policy.UrlShortingCreate),
  ]),
};

export const DEFAULT_CMS_KIT_PRO_ADMIN_ENTITY_PROPS: {
  [K in keyof CmsKitProAdminRecords]: EntityProp<CmsKitProAdminRecords[K]>[];
} = {
  [Keys.NewsletterRecordList]: NewsletterRecordList.props,
  [Keys.PollList]: PollList.props,
  [Keys.FaqSectionList]: FaqSectionList.props,
  [Keys.FaqQuestionList]: FaqQuestionList.props,
  [Keys.PageFeedbackList]: PageFeedbackList.props,
  [Keys.ShortenedUrlList]: ShortenedUrlList.props,
};

export const DEFAULT_CMS_KIT_PRO_ADMIN_ENTITY_ACTIONS: {
  [K in keyof CmsKitProAdminRecords]: EntityAction<CmsKitProAdminRecords[K]>[];
} = {
  [Keys.NewsletterRecordList]: NewsletterRecordList.actions,
  [Keys.PollList]: PollList.actions,
  [Keys.FaqSectionList]: FaqSectionList.actions,
  [Keys.FaqQuestionList]: FaqQuestionList.actions,
  [Keys.PageFeedbackList]: PageFeedbackList.actions,
  [Keys.ShortenedUrlList]: ShortenedUrlList.actions,
};

export const DEFAULT_CMS_KIT_PRO_ADMIN_TOOLBAR_ACTIONS: {
  [K in keyof CmsKitProAdminRecords]: ToolbarAction<readonly CmsKitProAdminRecords[K][]>[];
} = {
  [Keys.NewsletterRecordList]: NewsletterRecordList.toolbar,
  [Keys.PollList]: PollList.toolbar,
  [Keys.FaqSectionList]: FaqSectionList.toolbar,
  [Keys.FaqQuestionList]: FaqQuestionList.toolbar,
  [Keys.PageFeedbackList]: PageFeedbackList.toolbar,
  [Keys.ShortenedUrlList]: ShortenedUrlList.toolbar,
};

const section = formProps<FaqSectionWithQuestionCountDto>(
  [
    {
      ...field('groupId', '::CmsKitProUi:GroupName', PropType.Enum, true),
      options: data => data.getInjected(CMS_KIT_PRO_FORM_OPTIONS).groups.value,
    },
    field('name', '::CmsKitProUi:SectionName', PropType.String, true),
    {
      ...field('order', '::CmsKitProUi:Order', PropType.Number),
      defaultValue: 0,
      validators: () => [Validators.min(0)],
    },
  ],
  createFaqSectionDtoValidators,
);
const question = formProps<FaqQuestionDto>(
  [
    field('title', 'Question', PropType.String, true),
    {
      ...field('text', '::CmsKitProUi:QuestionText', PropType.Text, true),
      component: markRaw(defineAsyncComponent(() => import('../components/AbpCmsHtmlEditor.vue'))),
    },
    {
      ...field('order', '::CmsKitProUi:Order', PropType.Number),
      defaultValue: 0,
      validators: () => [Validators.min(0)],
    },
  ],
  createFaqQuestionDtoValidators,
);
const poll = formProps<PollDto>(
  [
    field('question', 'Question', PropType.String, true),
    field('name', 'Name'),
    {
      ...field('code', '::CmsKitProUi:Code', PropType.String, true),
      readonly: data => !!data?.record.id,
    },
    {
      ...field('widget', 'Widget', PropType.Enum),
      options: data => data.getInjected(CMS_KIT_PRO_FORM_OPTIONS).widgets.value,
    },
    {
      ...field('allowMultipleVote', 'AllowMultipleVote', PropType.Boolean),
      readonly: data => !!data?.record.id,
    },
    { ...field('showVoteCount', 'ShowVoteCount', PropType.Boolean), defaultValue: true },
    {
      ...field('showResultWithoutGivingVote', 'ShowResultWithoutGivingVote', PropType.Boolean),
      defaultValue: true,
    },
    field('showHoursLeft', 'ShowHoursLeft', PropType.Boolean),
    field('startDate', 'StartDate', PropType.DateTime, true),
    field('endDate', 'EndDate', PropType.DateTime),
    field('resultShowingEndDate', 'ResultShowingEndDate', PropType.DateTime),
  ],
  createPollDtoValidators,
);
const urlCreate = formProps<ShortenedUrlDto>(
  [
    field('source', 'Source', PropType.String, true),
    field('target', 'Target', PropType.String, true),
    field('isRegex', '::CmsKitProUi:UseRegex', PropType.Boolean),
  ],
  createShortenedUrlDtoValidators,
);
const urlEdit = formProps<ShortenedUrlDto>(
  [
    { ...field('source', 'Source'), readonly: () => true },
    field('target', 'Target', PropType.String, true),
    { ...field('isRegex', '::CmsKitProUi:UseRegex', PropType.Boolean), readonly: () => true },
  ],
  updateShortenedUrlDtoValidators,
);
export const DEFAULT_CMS_KIT_PRO_ADMIN_CREATE_FORM_PROPS: {
  [K in keyof CmsKitProAdminFormRecords]: FormProp<CmsKitProAdminFormRecords[K]>[];
} = {
  [Keys.FaqSectionModal]: section,
  [Keys.FaqQuestionModal]: question,
  [Keys.PollModal]: poll,
  [Keys.ShortenedUrlModal]: urlCreate,
};
export const DEFAULT_CMS_KIT_PRO_ADMIN_EDIT_FORM_PROPS: {
  [K in keyof CmsKitProAdminFormRecords]: FormProp<CmsKitProAdminFormRecords[K]>[];
} = {
  [Keys.FaqSectionModal]: section,
  [Keys.FaqQuestionModal]: question,
  [Keys.PollModal]: poll,
  [Keys.ShortenedUrlModal]: urlEdit,
};
