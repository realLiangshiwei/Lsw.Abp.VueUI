import type { ExtensibleAuditedEntityDto } from '@lsw-abpvue/core';
import type { FileIconType } from './file-icon-type.enum.js';

export interface DownloadTokenResultDto {
  token?: string | undefined;
}

export interface FileDescriptorDto extends ExtensibleAuditedEntityDto<string> {
  directoryId?: string | null | undefined;
  name?: string | undefined;
  mimeType?: string | undefined;
  size: number;
  concurrencyStamp?: string | undefined;
  shared: boolean;
  shareToken?: string | undefined;
}

export interface FileIconInfo {
  icon?: string | undefined;
  type: FileIconType;
}

export interface FileUploadPreInfoDto {
  fileName?: string | undefined;
  doesExist: boolean;
  hasValidName: boolean;
}

export interface FileUploadPreInfoRequest {
  directoryId?: string | null | undefined;
  fileName?: string | undefined;
  size?: number | undefined;
}

export interface MoveFileInput {
  id?: string | undefined;
  newDirectoryId?: string | null | undefined;
  concurrencyStamp?: string | undefined;
}

export interface RenameFileInput {
  name: string;
  concurrencyStamp?: string | undefined;
}

export interface StorageSizeInfoDto {
  totalUsedSize: number;
  maxStorageSize: number;
  availableSize: number;
  formattedUsedSize?: string | undefined;
  formattedMaxSize?: string | undefined;
  formattedAvailableSize?: string | undefined;
}
