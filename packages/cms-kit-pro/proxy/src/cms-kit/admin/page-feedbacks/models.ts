import type { EntityDto, PagedAndSortedResultRequestDto } from '@lsw-abpvue/core';

export interface CmsKitPageFeedbackSettingDto {
  isAutoHandled: boolean;
  requireCommentsForNegativeFeedback: boolean;
}

export interface GetPageFeedbackListAsFileInput {
  entityType?: string | undefined;
  entityId?: string | undefined;
  isHandled?: boolean | null | undefined;
  isUseful?: boolean | null | undefined;
  url?: string | undefined;
  hasUserNote?: boolean | null | undefined;
  hasAdminNote?: boolean | null | undefined;
}

export interface GetPageFeedbackListInput extends PagedAndSortedResultRequestDto {
  entityType?: string | undefined;
  entityId?: string | undefined;
  isHandled?: boolean | null | undefined;
  isUseful?: boolean | null | undefined;
  url?: string | undefined;
  hasUserNote?: boolean | null | undefined;
  hasAdminNote?: boolean | null | undefined;
}

export interface PageFeedbackDto extends EntityDto<string> {
  entityType?: string | undefined;
  entityId?: string | undefined;
  url?: string | undefined;
  isUseful: boolean;
  userNote?: string | undefined;
  isHandled: boolean;
  adminNote?: string | undefined;
  tenantId?: string | null | undefined;
  creationTime: string;
}

export interface PageFeedbackSettingDto extends EntityDto<string> {
  entityType?: string | undefined;
  emailAddresses?: string | undefined;
  tenantId?: string | null | undefined;
}

export interface UpdateCmsKitPageFeedbackSettingDto {
  isAutoHandled?: boolean | undefined;
  requireCommentsForNegativeFeedback?: boolean | undefined;
}

export interface UpdatePageFeedbackDto {
  isHandled?: boolean | undefined;
  adminNote?: string | undefined;
}

export interface UpdatePageFeedbackSettingDto {
  id?: string | undefined;
  entityType?: string | undefined;
  emailAddresses?: string | undefined;
}

export interface UpdatePageFeedbackSettingsInput {
  settings?: UpdatePageFeedbackSettingDto[] | undefined;
}
