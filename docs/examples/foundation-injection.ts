import {
  createInjector,
  defineService,
  defineToken,
  inject,
  makeEnvironmentProviders,
  type ServiceOf,
} from '@lsw-abpvue/core';
import { computed, ref } from 'vue';

export const DOCUMENTATION_PREFIX = defineToken<string>('DOCUMENTATION_PREFIX');

export const DocumentationCounter = defineService('DocumentationCounter', () => {
  const prefix = inject(DOCUMENTATION_PREFIX, { optional: true }) ?? 'Items';
  const count = ref(0);
  return {
    count: computed(() => count.value),
    label: computed(() => `${prefix}: ${count.value}`),
    increment: () => {
      count.value += 1;
    },
  };
});
export type DocumentationCounter = ServiceOf<typeof DocumentationCounter>;

export const documentationCounterProviders = makeEnvironmentProviders([
  { provide: DOCUMENTATION_PREFIX, useValue: 'Books' },
]);

export function demonstrateCounterScopes() {
  const root = createInjector([{ provide: DOCUMENTATION_PREFIX, useValue: 'Books' }]);
  const child = createInjector([{ provide: DOCUMENTATION_PREFIX, useValue: 'Orders' }], root);
  const shared = child.get(DocumentationCounter);
  const result = {
    sharedRootInstance: shared === root.get(DocumentationCounter),
    rootLabel: shared.label.value,
  };
  child.destroy();
  root.destroy();
  return result;
}
