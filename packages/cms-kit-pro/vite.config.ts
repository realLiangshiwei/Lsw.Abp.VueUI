import { defineAbpLibConfig } from '../../scripts/vite-lib-preset.ts';

export default defineAbpLibConfig({
  packageUrl: import.meta.url,
  cssFileName: 'style',
  external: [/^@toast-ui\/editor(?:\/dist\/i18n\/[^/]+)?$/],
  entries: {
    index: 'src/index.ts',
    'common/index': 'common/src/index.ts',
    'config/index': 'config/src/index.ts',
    'proxy/index': 'proxy/src/index.ts',
  },
});
