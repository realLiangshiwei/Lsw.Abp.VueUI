import type { PagedResultRequestDto } from '@lsw-abpvue/core';
import type { ChatMessageDto } from '../messages/models.js';
import type { ChatTargetUserInfo } from '../users/models.js';

export interface ChatConversationDto {
  messages?: ChatMessageDto[] | undefined;
  targetUserInfo?: ChatTargetUserInfo | undefined;
}

export interface DeleteConversationInput {
  targetUserId?: string | undefined;
}

export interface GetConversationInput extends PagedResultRequestDto {
  targetUserId?: string | undefined;
}

export interface MarkConversationAsReadInput {
  targetUserId?: string | undefined;
}
