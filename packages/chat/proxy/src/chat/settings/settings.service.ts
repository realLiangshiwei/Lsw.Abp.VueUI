import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type { ChatSettingsDto, SendOnEnterSettingDto } from './models.js';

export const SettingsService = defineService('SettingsService', () => {
  const rest = inject(RestService);
  const apiName = 'Chat';

  return {
    apiName,

    get: (config?: RestConfig): Promise<ChatSettingsDto> =>
      rest.request<never, ChatSettingsDto>(
        { method: 'GET', url: '/api/chat/settings' },
        { apiName, ...config },
      ),

    setSendOnEnterSetting: (input: SendOnEnterSettingDto, config?: RestConfig): Promise<void> =>
      rest.request<SendOnEnterSettingDto, void>(
        { method: 'POST', url: '/api/chat/settings/send-on-enter', body: input },
        { apiName, ...config },
      ),

    update: (input: ChatSettingsDto, config?: RestConfig): Promise<void> =>
      rest.request<ChatSettingsDto, void>(
        { method: 'PUT', url: '/api/chat/settings', body: input },
        { apiName, ...config },
      ),
  };
});
export type SettingsService = ServiceOf<typeof SettingsService>;
