import { IdentityComponents, type IdentityConfigOptions } from '@lsw-abpvue/identity';
import { customUserControl } from './custom-user-control';
import { userFormFields } from './user-form-fields';

const users = IdentityComponents.Users;
export const combinedUserFormFields = {
  createFormPropContributors: {
    [users]: [
      ...userFormFields.createFormPropContributors[users],
      ...customUserControl.createFormPropContributors[users],
    ],
  },
  editFormPropContributors: {
    [users]: [
      ...userFormFields.editFormPropContributors[users],
      ...customUserControl.editFormPropContributors[users],
    ],
  },
} satisfies IdentityConfigOptions;
