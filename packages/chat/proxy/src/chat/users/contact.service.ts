import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type { ChatContactDto, GetContactsInput } from './models.js';

export const ContactService = defineService('ContactService', () => {
  const rest = inject(RestService);
  const apiName = 'Chat';

  return {
    apiName,

    getContacts: (input: GetContactsInput, config?: RestConfig): Promise<ChatContactDto[]> =>
      rest.request<never, ChatContactDto[]>(
        {
          method: 'GET',
          url: '/api/chat/contact/contacts',
          params: { filter: input.filter, includeOtherContacts: input.includeOtherContacts },
        },
        { apiName, ...config },
      ),

    getTotalUnreadMessageCount: (config?: RestConfig): Promise<number> =>
      rest.request<never, number>(
        { method: 'GET', url: '/api/chat/contact/total-unread-message-count' },
        { apiName, ...config },
      ),
  };
});
export type ContactService = ServiceOf<typeof ContactService>;
