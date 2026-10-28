import { mapEnumToOptions } from '@lsw-abpvue/core';

export enum ChatDeletingConversations {
  Enabled = 1,
  Disabled = 2,
}

export const chatDeletingConversationsOptions = mapEnumToOptions(ChatDeletingConversations);
