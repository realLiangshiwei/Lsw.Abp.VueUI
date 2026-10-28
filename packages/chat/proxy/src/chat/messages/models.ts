import type { ChatMessageSide } from './chat-message-side.enum.js';

export interface ChatMessageDto {
  id: string;
  message?: string | undefined;
  messageDate: string;
  isRead: boolean;
  readDate: string;
  side: ChatMessageSide;
}

export interface DeleteMessageInput {
  targetUserId?: string | undefined;
  messageId?: string | undefined;
}

export interface SendMessageInput {
  targetUserId?: string | undefined;
  message: string;
}
