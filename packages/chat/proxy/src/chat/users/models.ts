import type { ChatMessageSide } from '../messages/chat-message-side.enum.js';

export interface ChatContactDto {
  userId: string;
  name?: string | undefined;
  surname?: string | undefined;
  username?: string | undefined;
  hasChatPermission: boolean;
  lastMessageSide: ChatMessageSide;
  lastMessage?: string | undefined;
  lastMessageDate?: string | null | undefined;
  unreadMessageCount: number;
}

export interface ChatTargetUserInfo {
  userId: string;
  name?: string | undefined;
  surname?: string | undefined;
  username?: string | undefined;
}

export interface GetContactsInput {
  filter?: string | undefined;
  includeOtherContacts?: boolean | undefined;
}
