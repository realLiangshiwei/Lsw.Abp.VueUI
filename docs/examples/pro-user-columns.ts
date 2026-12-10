import { EntityProp, PropType } from '@lsw-abpvue/components';
import { IdentityProComponents, type IdentityProConfigOptions } from '@lsw-abpvue/identity-pro';
import type { IdentityUserDto } from '@lsw-abpvue/identity-pro/proxy';

export const proUserColumns = {
  entityPropContributors: {
    [IdentityProComponents.Users]: [
      props => {
        props.addAfter(
          EntityProp.create<IdentityUserDto>({
            name: 'fullName',
            type: PropType.String,
            displayName: '::FullName',
            valueResolver: data =>
              [data.record.name, data.record.surname].filter(Boolean).join(' '),
          }),
          prop => prop.name === 'surname',
        );
      },
    ],
  },
} satisfies IdentityProConfigOptions;
