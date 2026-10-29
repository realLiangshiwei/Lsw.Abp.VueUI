import { ConfigStateService, defineService, inject } from '@lsw-abpvue/core';
import { computed } from 'vue';

/** Restrictions applied before the server validates an upload. */
export interface FileUploadOptions {
  maxFileSize?: number | undefined;
  maxNumberOfFiles?: number | undefined;
  allowedFileTypes?: readonly string[] | undefined;
  autoProceed?: boolean | undefined;
}

export const FILE_UPLOAD_OPTIONS = defineService<FileUploadOptions>(
  'FILE_UPLOAD_OPTIONS',
  () => ({}),
);
export const FILE_MANAGEMENT_FEATURES = defineService('FILE_MANAGEMENT_FEATURES', () => {
  const config = inject(ConfigStateService);
  return computed(() => ({
    enable: config.snapshot().features.values['FileManagement.Enable']?.toLowerCase() !== 'false',
  }));
});
