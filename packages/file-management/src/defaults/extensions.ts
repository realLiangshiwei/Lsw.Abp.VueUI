import { EntityAction, EntityProp, PropType, ToolbarAction } from '@lsw-abpvue/components';
import type { PropData } from '@lsw-abpvue/components';
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';
import { markRaw } from 'vue';
import AbpFileNameCell from '../components/AbpFileNameCell.vue';
import { FileManagementComponents as Keys } from '../enums/components.js';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import { formatFileSize } from '../utils/files.js';
import type { FileAction, FileDialog } from '../utils/use-file-management.js';

const operations: readonly [string, FileAction, FileDialog | 'open' | 'remove'][] = [
  ['Open', 'view', 'open'],
  ['Rename', 'edit', 'rename'],
  ['Move', 'move', 'move'],
  ['Delete', 'delete', 'remove'],
  ['Share', 'share', 'share'],
  ['Permissions', 'permissions', 'permissions'],
];
export const DEFAULT_FILE_MANAGEMENT_DIRECTORY_CONTENT_DTO_ENTITY_ACTIONS =
  EntityAction.createMany<DirectoryContentDto>([
    ...operations.map(([text, ability, operation]) => ({
      text: text === 'Delete' ? 'AbpUi::Delete' : `FileManagement::${text}`,
      visible: (data?: PropData<DirectoryContentDto>) =>
        Boolean(
          data &&
          (operation !== 'open' || data.record.isDirectory) &&
          data.getInjected(FILE_MANAGEMENT_WORKSPACE).can(ability, data.record),
        ),
      action: (data: PropData<DirectoryContentDto>) => {
        const workspace = data.getInjected(FILE_MANAGEMENT_WORKSPACE);
        if (operation === 'open') workspace.open(data.record);
        else if (operation === 'remove') void workspace.remove(data.record);
        else workspace.openDialog(operation, data.record);
      },
    })),
    {
      text: 'FileManagement::Download',
      visible: data =>
        Boolean(
          data &&
          !data.record.isDirectory &&
          data.getInjected(FILE_MANAGEMENT_WORKSPACE).can('view', data.record),
        ),
      action: data => data.getInjected(FILE_MANAGEMENT_WORKSPACE).open(data.record),
    },
  ]);
export const DEFAULT_FILE_MANAGEMENT_DIRECTORY_CONTENT_DTO_ENTITY_PROPS =
  EntityProp.createMany<DirectoryContentDto>([
    {
      name: 'name',
      displayName: 'FileManagement::Name',
      type: PropType.String,
      sortable: true,
      component: markRaw(AbpFileNameCell),
    },
    {
      name: 'size',
      displayName: 'FileManagement::Size',
      type: PropType.String,
      sortable: true,
      columnWidth: 100,
      valueResolver: ({ record }) => (record.isDirectory ? '' : formatFileSize(record.size)),
    },
  ]);
export const DEFAULT_FILE_MANAGEMENT_DIRECTORY_CONTENT_TOOLBAR_ACTIONS = ToolbarAction.createMany<
  readonly DirectoryContentDto[]
>([]);
export const DEFAULT_FILE_MANAGEMENT_ENTITY_ACTIONS = {
  [Keys.FolderContent]: DEFAULT_FILE_MANAGEMENT_DIRECTORY_CONTENT_DTO_ENTITY_ACTIONS,
};
export const DEFAULT_FILE_MANAGEMENT_ENTITY_PROPS = {
  [Keys.FolderContent]: DEFAULT_FILE_MANAGEMENT_DIRECTORY_CONTENT_DTO_ENTITY_PROPS,
};
export const DEFAULT_FILE_MANAGEMENT_TOOLBAR_ACTIONS = {
  [Keys.FolderContent]: DEFAULT_FILE_MANAGEMENT_DIRECTORY_CONTENT_TOOLBAR_ACTIONS,
};
