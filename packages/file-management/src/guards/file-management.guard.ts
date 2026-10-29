import { inject } from '@lsw-abpvue/core';
import { FILE_MANAGEMENT_FEATURES } from '@lsw-abpvue/file-management/common';

export function fileManagementGuard(): boolean {
  return inject(FILE_MANAGEMENT_FEATURES).value.enable;
}
