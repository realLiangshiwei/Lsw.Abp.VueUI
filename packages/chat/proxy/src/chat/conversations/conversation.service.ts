import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type { ChatMessageDto, DeleteMessageInput, SendMessageInput } from '../messages/models.js';
import type {
  ChatConversationDto,
  DeleteConversationInput,
  GetConversationInput,
  MarkConversationAsReadInput,
} from './models.js';

export const ConversationService = defineService('ConversationService', () => {
  const rest = inject(RestService);
  const apiName = 'Chat';

  return {
    apiName,

    deleteConversation: (input: DeleteConversationInput, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'DELETE',
          url: '/api/chat/conversation/delete-conversation',
          params: { targetUserId: input.targetUserId },
        },
        { apiName, ...config },
      ),

    deleteMessage: (input: DeleteMessageInput, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'DELETE',
          url: '/api/chat/conversation/delete-message',
          params: { targetUserId: input.targetUserId, messageId: input.messageId },
        },
        { apiName, ...config },
      ),

    getConversation: (
      input: GetConversationInput,
      config?: RestConfig,
    ): Promise<ChatConversationDto> =>
      rest.request<never, ChatConversationDto>(
        {
          method: 'GET',
          url: '/api/chat/conversation/conversation',
          params: {
            targetUserId: input.targetUserId,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    markConversationAsRead: (
      input: MarkConversationAsReadInput,
      config?: RestConfig,
    ): Promise<void> =>
      rest.request<MarkConversationAsReadInput, void>(
        { method: 'POST', url: '/api/chat/conversation/mark-conversation-as-read', body: input },
        { apiName, ...config },
      ),

    sendMessage: (input: SendMessageInput, config?: RestConfig): Promise<ChatMessageDto> =>
      rest.request<SendMessageInput, ChatMessageDto>(
        { method: 'POST', url: '/api/chat/conversation/send-message', body: input },
        { apiName, ...config },
      ),
  };
});
export type ConversationService = ServiceOf<typeof ConversationService>;
