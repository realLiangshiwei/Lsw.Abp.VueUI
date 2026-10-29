import type {
  EntityActionContributorCallback,
  EntityPropContributorCallback,
  ToolbarActionContributorCallback,
} from '@lsw-abpvue/components';
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';
import { describe, expectTypeOf, it } from 'vitest';
import type { FileManagementConfigOptions } from './tokens/extensions.token.js';

describe('file contribution types', () => {
  it('preserves DirectoryContentDto for all three extension sets', () => {
    type Key = 'FileManagement.FolderContentComponent';
    expectTypeOf<
      NonNullable<NonNullable<FileManagementConfigOptions['entityActionContributors']>[Key]>[number]
    >().toEqualTypeOf<EntityActionContributorCallback<DirectoryContentDto>>();
    expectTypeOf<
      NonNullable<NonNullable<FileManagementConfigOptions['entityPropContributors']>[Key]>[number]
    >().toEqualTypeOf<EntityPropContributorCallback<DirectoryContentDto>>();
    expectTypeOf<
      NonNullable<
        NonNullable<FileManagementConfigOptions['toolbarActionContributors']>[Key]
      >[number]
    >().toEqualTypeOf<ToolbarActionContributorCallback<readonly DirectoryContentDto[]>>();
  });
});
