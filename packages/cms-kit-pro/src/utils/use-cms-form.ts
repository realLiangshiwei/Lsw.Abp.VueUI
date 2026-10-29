import {
  EXTENSIONS_IDENTIFIER,
  useExtensibleForm,
  type ExtensibleForm,
} from '@lsw-abpvue/components';
import { provideAbp, type ProviderInput } from '@lsw-abpvue/core';
import { useServerValidation } from '@lsw-abpvue/theme-shared';
import { shallowRef } from 'vue';

export function useCmsForm<R extends object>(identifier: string, providers: ProviderInput[] = []) {
  const form = shallowRef<ExtensibleForm<R>>();
  const record = shallowRef<R>();
  let baseline: Record<string, unknown> = {};
  const injector = provideAbp([
    { provide: EXTENSIONS_IDENTIFIER, useValue: identifier },
    ...providers,
  ]);
  useServerValidation({ setServerErrors: errors => form.value?.form.setServerErrors(errors) });
  function build(value?: R, defaults: Record<string, unknown> = {}) {
    record.value = value;
    baseline = Object.fromEntries(Object.entries(value ?? defaults));
    form.value = injector.runInContext(() => useExtensibleForm<R>(value));
    if (!value) form.value.form.reset(defaults);
  }
  const toRequestBody = () => ({ ...baseline, ...form.value?.toRequestBody() });
  return { form, record, build, toRequestBody };
}
