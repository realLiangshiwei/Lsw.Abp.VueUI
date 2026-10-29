import { defineToken } from '@lsw-abpvue/core';
import type { FileManagementWorkspace } from '../utils/use-file-management.js';

/** The active workspace supplied to replacement components and contributed actions. */
export const FILE_MANAGEMENT_WORKSPACE = defineToken<FileManagementWorkspace>(
  'FILE_MANAGEMENT_WORKSPACE',
);
