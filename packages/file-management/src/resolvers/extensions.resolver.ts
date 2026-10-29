import {
  ExtensionsService,
  mergeWithDefaultActions,
  mergeWithDefaultProps,
} from '@lsw-abpvue/components';
import { inject } from '@lsw-abpvue/core';
import { FileManagementComponents as Keys } from '../enums/components.js';
import * as defaults from '../defaults/extensions.js';
import {
  FILE_MANAGEMENT_ENTITY_ACTION_CONTRIBUTORS,
  FILE_MANAGEMENT_ENTITY_PROP_CONTRIBUTORS,
  FILE_MANAGEMENT_TOOLBAR_ACTION_CONTRIBUTORS,
} from '../tokens/extensions.token.js';

export function fileManagementExtensionsResolver(): void {
  const extensions = inject(ExtensionsService);
  const optional = { optional: true } as const;
  mergeWithDefaultActions(
    extensions.entityActions,
    defaults.DEFAULT_FILE_MANAGEMENT_ENTITY_ACTIONS,
    {
      [Keys.FolderContent]:
        inject(FILE_MANAGEMENT_ENTITY_ACTION_CONTRIBUTORS, optional)?.[Keys.FolderContent] ?? [],
    },
  );
  mergeWithDefaultActions(
    extensions.toolbarActions,
    defaults.DEFAULT_FILE_MANAGEMENT_TOOLBAR_ACTIONS,
    {
      [Keys.FolderContent]:
        inject(FILE_MANAGEMENT_TOOLBAR_ACTION_CONTRIBUTORS, optional)?.[Keys.FolderContent] ?? [],
    },
  );
  mergeWithDefaultProps(
    extensions.entityProps,
    defaults.DEFAULT_FILE_MANAGEMENT_ENTITY_PROPS,
    {},
    {
      [Keys.FolderContent]:
        inject(FILE_MANAGEMENT_ENTITY_PROP_CONTRIBUTORS, optional)?.[Keys.FolderContent] ?? [],
    },
  );
}
