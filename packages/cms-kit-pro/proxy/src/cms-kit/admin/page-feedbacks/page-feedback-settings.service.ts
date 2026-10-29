import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type { CmsKitPageFeedbackSettingDto, UpdateCmsKitPageFeedbackSettingDto } from './models.js';

export const PageFeedbackSettingsService = defineService('PageFeedbackSettingsService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    get: (config?: RestConfig): Promise<CmsKitPageFeedbackSettingDto> =>
      rest.request<never, CmsKitPageFeedbackSettingDto>(
        { method: 'GET', url: '/api/cms-kit-admin/page-feedbacks/settings' },
        { apiName, ...config },
      ),

    update: (input: UpdateCmsKitPageFeedbackSettingDto, config?: RestConfig): Promise<void> =>
      rest.request<UpdateCmsKitPageFeedbackSettingDto, void>(
        { method: 'POST', url: '/api/cms-kit-admin/page-feedbacks/settings', body: input },
        { apiName, ...config },
      ),
  };
});
export type PageFeedbackSettingsService = ServiceOf<typeof PageFeedbackSettingsService>;
