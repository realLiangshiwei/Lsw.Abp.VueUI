import type {
  ExtensibleAuditedEntityDto,
  ExtensibleObject,
  PagedAndSortedResultRequestDto,
} from '@lsw-abpvue/core';
import type { FileIconInfo } from '../files/models.js';

export interface CreateDirectoryInput extends ExtensibleObject {
  parentId?: string | null | undefined;
  name: string;
}

export interface DirectoryContentDto extends ExtensibleAuditedEntityDto<string> {
  name?: string | undefined;
  isDirectory: boolean;
  size: number;
  iconInfo?: FileIconInfo | undefined;
  concurrencyStamp?: string | undefined;
  shared: boolean;
  shareToken?: string | undefined;
  canView: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canMove: boolean;
  canDelete: boolean;
}

export interface DirectoryContentRequestInput extends PagedAndSortedResultRequestDto {
  filter?: string | undefined;
  id?: string | null | undefined;
}

export interface DirectoryDescriptorDto extends ExtensibleAuditedEntityDto<string> {
  name?: string | undefined;
  parentId?: string | null | undefined;
  concurrencyStamp?: string | undefined;
}

export interface DirectoryDescriptorInfoDto {
  id: string;
  name?: string | undefined;
  parentId?: string | null | undefined;
  hasChildren: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canMove: boolean;
  canDelete: boolean;
}

export interface MoveDirectoryInput {
  id?: string | undefined;
  newParentId?: string | null | undefined;
  concurrencyStamp?: string | undefined;
}

export interface RenameDirectoryInput {
  name: string;
  concurrencyStamp?: string | undefined;
}
