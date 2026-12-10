import { lazyRoutes } from '@lsw-abpvue/core/router';
import { provideIdentityConfig } from '@lsw-abpvue/identity/config';
import { defineComponent, h } from 'vue';
import type { RouteRecordRaw } from 'vue-router';

export const moduleProviders = [provideIdentityConfig()];
export const moduleRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    component: defineComponent({
      render: () => h('p', 'Select an available module from the application menu.'),
    }),
  },
  lazyRoutes('/identity', () =>
    import('@lsw-abpvue/identity').then(module => module.createIdentityRoutes()),
  ),
];
