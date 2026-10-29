import { AbpRouterOutlet } from '@lsw-abpvue/core/router';
import {
  FileManagementPolicyNames as Policy,
  FileManagementRouteNames as Names,
} from '@lsw-abpvue/file-management/config';
import type { RouteRecordRaw } from 'vue-router';
import AbpFileManagementPage from './components/AbpFileManagementPage.vue';
import { fileManagementGuard } from './guards/file-management.guard.js';
import { provideFileManagement } from './providers/file-management.provider.js';
import type { FileManagementConfigOptions } from './tokens/extensions.token.js';

export function createFileManagementRoutes(
  options: FileManagementConfigOptions = {},
): RouteRecordRaw[] {
  return [
    {
      path: '/file-management',
      component: AbpRouterOutlet,
      beforeEnter: fileManagementGuard,
      meta: {
        providers: provideFileManagement(options),
        requiresAuthentication: true,
        requiredPolicy: Policy.DirectoryDescriptor,
        title: Names.FileManagement,
        hideBreadcrumb: true,
      },
      children: [{ path: '', component: AbpFileManagementPage }],
    },
  ];
}
