import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  GetPageFeedbackListAsFileInput,
  GetPageFeedbackListInput,
  PageFeedbackDto,
  PageFeedbackSettingDto,
  UpdatePageFeedbackDto,
  UpdatePageFeedbackSettingsInput,
} from './models.js';

export const PageFeedbackAdminService = defineService('PageFeedbackAdminService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'DELETE',
          url: `/api/cms-kit-admin/page-feedback/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<PageFeedbackDto> =>
      rest.request<never, PageFeedbackDto>(
        {
          method: 'GET',
          url: `/api/cms-kit-admin/page-feedback/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    getEntityTypes: (config?: RestConfig): Promise<string[]> =>
      rest.request<never, string[]>(
        { method: 'GET', url: '/api/cms-kit-admin/page-feedback/entity-types' },
        { apiName, ...config },
      ),

    getList: (
      input: GetPageFeedbackListInput,
      config?: RestConfig,
    ): Promise<PagedResultDto<PageFeedbackDto>> =>
      rest.request<never, PagedResultDto<PageFeedbackDto>>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/page-feedback',
          params: {
            entityType: input.entityType,
            entityId: input.entityId,
            isHandled: input.isHandled,
            isUseful: input.isUseful,
            url: input.url,
            hasUserNote: input.hasUserNote,
            hasAdminNote: input.hasAdminNote,
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    getListAsExcelFile: (
      input: GetPageFeedbackListAsFileInput,
      config?: RestConfig,
    ): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: '/api/cms-kit-admin/page-feedback/export-as-excel',
          params: {
            entityType: input.entityType,
            entityId: input.entityId,
            isHandled: input.isHandled,
            isUseful: input.isUseful,
            url: input.url,
            hasUserNote: input.hasUserNote,
            hasAdminNote: input.hasAdminNote,
          },
        },
        { apiName, ...config },
      ),

    getSettings: (config?: RestConfig): Promise<PageFeedbackSettingDto[]> =>
      rest.request<never, PageFeedbackSettingDto[]>(
        { method: 'GET', url: '/api/cms-kit-admin/page-feedback/settings' },
        { apiName, ...config },
      ),

    update: (
      id: string,
      dto: UpdatePageFeedbackDto,
      config?: RestConfig,
    ): Promise<PageFeedbackDto> =>
      rest.request<UpdatePageFeedbackDto, PageFeedbackDto>(
        {
          method: 'PUT',
          url: `/api/cms-kit-admin/page-feedback/${encodeURIComponent(String(id))}`,
          body: dto,
        },
        { apiName, ...config },
      ),

    updateSettings: (input: UpdatePageFeedbackSettingsInput, config?: RestConfig): Promise<void> =>
      rest.request<UpdatePageFeedbackSettingsInput, void>(
        { method: 'PUT', url: '/api/cms-kit-admin/page-feedback/settings', body: input },
        { apiName, ...config },
      ),
  };
});
export type PageFeedbackAdminService = ServiceOf<typeof PageFeedbackAdminService>;
