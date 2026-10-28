import { mapEnumToOptions } from '@lsw-abpvue/core';

export enum ChatMessageSide {
  Sender = 1,
  Receiver = 2,
}

export const chatMessageSideOptions = mapEnumToOptions(ChatMessageSide);
