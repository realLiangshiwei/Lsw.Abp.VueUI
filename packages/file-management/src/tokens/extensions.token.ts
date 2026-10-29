import type {
  EntityActionContributorCallback,
  EntityPropContributorCallback,
  ToolbarActionContributorCallback,
} from '@lsw-abpvue/components';
import { defineToken } from '@lsw-abpvue/core';
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';
import type { FileManagementComponents } from '../enums/components.js';

export type FileManagementEntityActionContributors = {
  [FileManagementComponents.FolderContent]?:
    EntityActionContributorCallback<DirectoryContentDto>[] | undefined;
};
export type FileManagementEntityPropContributors = {
  [FileManagementComponents.FolderContent]?:
    EntityPropContributorCallback<DirectoryContentDto>[] | undefined;
};
export type FileManagementToolbarActionContributors = {
  [FileManagementComponents.FolderContent]?:
    ToolbarActionContributorCallback<readonly DirectoryContentDto[]>[] | undefined;
};

/** Contributions target the official FolderContent component key. */
export interface FileManagementConfigOptions {
  entityActionContributors?: FileManagementEntityActionContributors | undefined;
  entityPropContributors?: FileManagementEntityPropContributors | undefined;
  toolbarActionContributors?: FileManagementToolbarActionContributors | undefined;
  xsrfHeaderName?: string | undefined;
}
export const FILE_MANAGEMENT_ENTITY_ACTION_CONTRIBUTORS =
  defineToken<FileManagementEntityActionContributors>('FILE_MANAGEMENT_ENTITY_ACTION_CONTRIBUTORS');
export const FILE_MANAGEMENT_ENTITY_PROP_CONTRIBUTORS =
  defineToken<FileManagementEntityPropContributors>('FILE_MANAGEMENT_ENTITY_PROP_CONTRIBUTORS');
export const FILE_MANAGEMENT_TOOLBAR_ACTION_CONTRIBUTORS =
  defineToken<FileManagementToolbarActionContributors>(
    'FILE_MANAGEMENT_TOOLBAR_ACTION_CONTRIBUTORS',
  );
export const FILE_MANAGEMENT_XSRF_HEADER_NAME = defineToken<string>(
  'FILE_MANAGEMENT_XSRF_HEADER_NAME',
);
