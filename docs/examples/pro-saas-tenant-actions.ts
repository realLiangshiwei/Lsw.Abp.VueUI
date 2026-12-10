import { EntityAction } from '@lsw-abpvue/components';
import { SAAS_TENANTS_PAGE, SaasComponents, type SaasConfigOptions } from '@lsw-abpvue/saas';
import type { SaasTenantDto } from '@lsw-abpvue/saas/proxy';

export const tenantActionOptions = {
  entityActionContributors: {
    [SaasComponents.Tenants]: [
      actions => {
        actions.dropByValue(action => action.text === 'Saas::InviteUser');
        actions.addTail(
          EntityAction.create<SaasTenantDto>({
            text: 'Saas::InviteUser',
            displayText: '::InviteTenantAdministrator',
            permission: 'Saas.Tenants.Create',
            action: data => data.getInjected(SAAS_TENANTS_PAGE).operate(data.record, 'invite'),
          }),
        );
      },
    ],
  },
} satisfies SaasConfigOptions;
