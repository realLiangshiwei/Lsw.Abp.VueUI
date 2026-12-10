import { EntityAction } from '@lsw-abpvue/components';
import {
  CMS_KIT_PRO_PAGE,
  CmsKitProAdminComponents,
  type CmsKitProAdminConfigOptions,
} from '@lsw-abpvue/cms-kit-pro';
import type { PollDto } from '@lsw-abpvue/cms-kit-pro/proxy';

export const cmsPollOptions = {
  entityActionContributors: {
    [CmsKitProAdminComponents.PollList]: [
      actions => {
        actions.dropByValue(action => action.text === 'CmsKit::ShowResults');
        actions.addTail(
          EntityAction.create<PollDto>({
            text: 'CmsKit::ShowResults',
            displayText: '::InspectPollResults',
            permission: 'CmsKit.Poll',
            action: data => data.getInjected(CMS_KIT_PRO_PAGE).execute('results', data.record),
          }),
        );
      },
    ],
  },
} satisfies CmsKitProAdminConfigOptions;
