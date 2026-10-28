import { AbpHttpError } from '@lsw-abpvue/core';

export function isUncertainWriteError(error: unknown): boolean {
  return !(
    error instanceof AbpHttpError &&
    error.status >= 400 &&
    error.status < 500 &&
    error.status !== 408
  );
}
