import type { ProviderInput } from '@lsw-abpvue/core';
import {
  FILE_MANAGEMENT_ENTITY_ACTION_CONTRIBUTORS,
  FILE_MANAGEMENT_ENTITY_PROP_CONTRIBUTORS,
  FILE_MANAGEMENT_TOOLBAR_ACTION_CONTRIBUTORS,
  FILE_MANAGEMENT_XSRF_HEADER_NAME,
  type FileManagementConfigOptions,
} from '../tokens/extensions.token.js';

/** Registers list contributions and the uploader's anti-forgery header name. */
export function provideFileManagement(options: FileManagementConfigOptions = {}): ProviderInput[] {
  return [
    {
      provide: FILE_MANAGEMENT_ENTITY_ACTION_CONTRIBUTORS,
      useValue: options.entityActionContributors ?? {},
    },
    {
      provide: FILE_MANAGEMENT_ENTITY_PROP_CONTRIBUTORS,
      useValue: options.entityPropContributors ?? {},
    },
    {
      provide: FILE_MANAGEMENT_TOOLBAR_ACTION_CONTRIBUTORS,
      useValue: options.toolbarActionContributors ?? {},
    },
    {
      provide: FILE_MANAGEMENT_XSRF_HEADER_NAME,
      useValue: options.xsrfHeaderName ?? 'RequestVerificationToken',
    },
  ];
}
