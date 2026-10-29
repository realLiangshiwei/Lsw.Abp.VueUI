import {
  inject,
  LayoutType,
  makeEnvironmentProviders,
  onServiceDestroy,
  provideAppInitializer,
  RoutesService,
  type EnvironmentProviders,
  type ProviderInput,
} from '@lsw-abpvue/core';
import {
  FILE_MANAGEMENT_FEATURES,
  FILE_UPLOAD_OPTIONS,
  FileManagementRouteNames as Names,
  type FileUploadOptions,
} from '@lsw-abpvue/file-management/common';
import { watch } from 'vue';
import { FileManagementPolicyNames as Policy } from '../enums/policy-names.js';

/** Configures the native file queue without coupling the module to an upload library. */
export function withFileUploadOptions(options: FileUploadOptions): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: FILE_UPLOAD_OPTIONS, useValue: options }]);
}

/** Registers navigation and the current tenant's feature visibility. */
export function provideFileManagementConfig(...features: ProviderInput[]): EnvironmentProviders {
  return makeEnvironmentProviders([
    ...features,
    provideAppInitializer(() => {
      const routes = inject(RoutesService);
      const enabled = inject(FILE_MANAGEMENT_FEATURES);
      routes.add([
        {
          name: Names.FileManagement,
          path: '/file-management',
          requiredPolicy: Policy.DirectoryDescriptor,
          layout: LayoutType.application,
          iconClass: 'bi bi-folder2-open',
          order: 30,
        },
      ]);
      onServiceDestroy(
        watch(enabled, value => routes.patch(Names.FileManagement, { invisible: !value.enable }), {
          immediate: true,
          flush: 'sync',
        }),
      );
    }),
  ]);
}
