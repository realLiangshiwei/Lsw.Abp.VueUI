import type { SaasConfigOptions } from '@lsw-abpvue/saas';

export function createTenantValidationOptions(
  localize: (key: string) => string,
): SaasConfigOptions {
  return {
    tenantFormValidators: [
      form => {
        const name = String(form.value.name ?? '');
        return name.startsWith('internal-')
          ? [{ message: localize('::ReservedTenantPrefix'), members: ['name'] }]
          : null;
      },
    ],
  };
}
