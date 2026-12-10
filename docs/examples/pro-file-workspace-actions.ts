import { ToolbarAction } from '@lsw-abpvue/components';
import {
  FILE_MANAGEMENT_WORKSPACE,
  FileManagementComponents,
  type FileManagementConfigOptions,
} from '@lsw-abpvue/file-management';
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';

export const fileWorkspaceOptions = {
  toolbarActionContributors: {
    [FileManagementComponents.FolderContent]: [
      actions => {
        actions.addTail(
          ToolbarAction.create<readonly DirectoryContentDto[]>({
            text: '::UploadHere',
            icon: 'bi bi-upload',
            visible: data =>
              Boolean(data && data.getInjected(FILE_MANAGEMENT_WORKSPACE).canCreate(true)),
            action: data => data.getInjected(FILE_MANAGEMENT_WORKSPACE).openUpload(),
          }),
        );
      },
    ],
  },
} satisfies FileManagementConfigOptions;
