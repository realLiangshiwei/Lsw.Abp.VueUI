import { mapEnumToOptions } from '@lsw-abpvue/core';

export enum FileIconType {
  FontAwesome = 0,
  Url = 1,
}

export const fileIconTypeOptions = mapEnumToOptions(FileIconType);
