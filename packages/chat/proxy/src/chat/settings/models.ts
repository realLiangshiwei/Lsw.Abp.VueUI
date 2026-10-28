import type { ChatDeletingConversations } from '../messages/chat-deleting-conversations.enum.js';
import type { ChatDeletingMessages } from '../messages/chat-deleting-messages.enum.js';

export interface ChatSettingsDto {
  deletingMessages?: ChatDeletingMessages | undefined;
  messageDeletionPeriod?: number | undefined;
  deletingConversations?: ChatDeletingConversations | undefined;
}

export interface SendOnEnterSettingDto {
  sendOnEnter?: boolean | undefined;
}
