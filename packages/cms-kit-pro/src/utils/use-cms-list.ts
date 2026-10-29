import { EXTENSIONS_IDENTIFIER } from '@lsw-abpvue/components';
import {
  AbpHttpError,
  inject,
  provideAbp,
  useListService,
  type PageQueryParams,
  type PagedResultDto,
  type RestConfig,
} from '@lsw-abpvue/core';
import type { CmsKitProCapability } from '@lsw-abpvue/cms-kit-pro/common';
import { HttpErrorHandlerService } from '@lsw-abpvue/theme-shared';
import { watch } from 'vue';
import { cmsKitProAdminExtensionsResolver } from '../resolvers/extensions.resolver.js';
import { CMS_KIT_PRO_PAGE, type CmsKitProPageCommands } from '../tokens/extensions.token.js';
import { useCmsKitPro } from './use-cms-kit-pro.js';

export function useCmsList<R>(
  identifier: string,
  capability: CmsKitProCapability,
  query: (query: PageQueryParams, options: RestConfig) => Promise<PagedResultDto<R>>,
  execute: CmsKitProPageCommands['execute'],
) {
  const state = useCmsKitPro(capability);
  const errors = inject(HttpErrorHandlerService);
  const list = useListService({ persistKey: identifier });
  const { items, error } = list.hookToQuery(async (input, cancel) => {
    const empty = { items: [], totalCount: 0 };
    if (!state.allowed.value) return empty;
    const signal = AbortSignal.any([cancel, state.signal()]);
    try {
      const result = await query(input, { signal, skipHandleError: true });
      return signal.aborted ? empty : result;
    } catch (cause) {
      if (!signal.aborted && cause instanceof AbpHttpError) await errors.handle(cause);
      throw cause;
    }
  });
  const injector = provideAbp([
    { provide: EXTENSIONS_IDENTIFIER, useValue: identifier },
    { provide: CMS_KIT_PRO_PAGE, useValue: { execute } },
  ]);
  injector.runInContext(cmsKitProAdminExtensionsResolver);
  watch(
    state.context,
    () => {
      items.value = [];
      error.value = null;
      list.totalCount.value = 0;
      injector.runInContext(cmsKitProAdminExtensionsResolver);
      list.get();
    },
    { flush: 'sync' },
  );
  return { ...state, list, items, error, injector };
}
export type CmsKitProList<R> = ReturnType<typeof useCmsList<R>>;
