import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type { CmsKitContactSettingDto, UpdateCmsKitContactSettingDto } from './models.js';

export const ContactSettingService = defineService('ContactSettingService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    get: (config?: RestConfig): Promise<CmsKitContactSettingDto> =>
      rest.request<never, CmsKitContactSettingDto>(
        { method: 'GET', url: '/api/cms-kit-admin/contact/settings' },
        { apiName, ...config },
      ),

    update: (input: UpdateCmsKitContactSettingDto, config?: RestConfig): Promise<void> =>
      rest.request<UpdateCmsKitContactSettingDto, void>(
        { method: 'POST', url: '/api/cms-kit-admin/contact/settings', body: input },
        { apiName, ...config },
      ),
  };
});
export type ContactSettingService = ServiceOf<typeof ContactSettingService>;
