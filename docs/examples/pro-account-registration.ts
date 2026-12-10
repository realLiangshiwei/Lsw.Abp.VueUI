import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideAccountProConfig } from '@lsw-abpvue/account-pro/config';
import { provideAccountProAdminConfig } from '@lsw-abpvue/account-pro/admin/config';
import { provideSettingManagementConfig } from '@lsw-abpvue/setting-management/config';

export const accountProviders = [
  provideAccountProConfig({ appName: 'MVC' }),
  provideSettingManagementConfig(),
  provideAccountProAdminConfig(),
];
export const accountRoutes = [
  lazyRoutes('/account', () =>
    import('@lsw-abpvue/account-pro').then(module => module.createAccountProRoutes()),
  ),
  lazyRoutes('/setting-management', () =>
    import('@lsw-abpvue/setting-management').then(module => module.createSettingManagementRoutes()),
  ),
];
