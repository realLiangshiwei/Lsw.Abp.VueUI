import type {
  EntityActionContributorCallback,
  FormPropContributorCallback,
  ToolbarActionContributorCallback,
} from '@lsw-abpvue/components';
import type { FaqQuestionDto, PollDto } from '@lsw-abpvue/cms-kit-pro/proxy';
import { describe, expectTypeOf, it } from 'vitest';
import type { CmsKitProAdminConfigOptions } from './tokens/extensions.token.js';

describe('CMS Pro contribution types', () => {
  it('preserves each generated row and form type', () => {
    expectTypeOf<
      NonNullable<
        NonNullable<
          CmsKitProAdminConfigOptions['entityActionContributors']
        >['CmsKitPro.Admin.PollList']
      >[number]
    >().toEqualTypeOf<EntityActionContributorCallback<PollDto>>();
    expectTypeOf<
      NonNullable<
        NonNullable<
          CmsKitProAdminConfigOptions['toolbarActionContributors']
        >['CmsKitPro.Admin.PollList']
      >[number]
    >().toEqualTypeOf<ToolbarActionContributorCallback<readonly PollDto[]>>();
    expectTypeOf<
      NonNullable<
        NonNullable<
          CmsKitProAdminConfigOptions['editFormPropContributors']
        >['CmsKitPro.Admin.FaqQuestionModal']
      >[number]
    >().toEqualTypeOf<FormPropContributorCallback<FaqQuestionDto>>();
  });
});
