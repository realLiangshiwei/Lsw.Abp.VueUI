import {
  AbpHttpError,
  ConfigStateService,
  inject,
  PermissionService,
  RestService,
  useDebounceFn,
  useLatest,
} from '@lsw-abpvue/core';
import type { PagedResultDto } from '@lsw-abpvue/core';
import { computed, onMounted, onScopeDispose, ref, watch } from 'vue';

interface CatalogueItem {
  id: string;
  name: string;
  category: string;
  price: number;
}

export function useDocumentationSearch() {
  const rest = inject(RestService);
  const config = inject(ConfigStateService);
  const permission = inject(PermissionService);
  const allowed = computed(
    () =>
      config.snapshot().currentUser.isAuthenticated && permission.isGranted('AbpIdentity.Users'),
  );
  const context = computed(() =>
    JSON.stringify([
      config.snapshot().currentUser.id,
      config.snapshot().currentTenant.id,
      allowed.value,
    ]),
  );
  const latest = useLatest<PagedResultDto<CatalogueItem>>();
  const filter = ref('');
  const items = ref<CatalogueItem[]>([]);
  const error = ref<string | null>(null);
  let revision = 0;

  async function search(term: string): Promise<void> {
    if (!allowed.value) return;
    const own = ++revision;
    error.value = null;
    try {
      const result = await latest.run(signal =>
        rest.request<never, PagedResultDto<CatalogueItem>>(
          {
            method: 'GET',
            url: '/api/app/documentation-catalog',
            params: { filter: term, skipCount: 0, maxResultCount: 10 },
          },
          { signal, skipHandleError: true },
        ),
      );
      if (own === revision && allowed.value && result !== undefined)
        items.value = result.items ?? [];
    } catch (cause) {
      if (own !== revision || !allowed.value) return;
      error.value =
        cause instanceof AbpHttpError
          ? (cause.error?.message ?? 'The catalogue could not be loaded.')
          : 'The catalogue could not be loaded.';
    }
  }

  const delayedSearch = useDebounceFn((term: string) => void search(term), 250);
  watch(
    filter,
    term => {
      revision += 1;
      latest.cancel();
      if (allowed.value) delayedSearch(term);
    },
    { flush: 'sync' },
  );
  watch(
    context,
    () => {
      revision += 1;
      delayedSearch.cancel();
      latest.cancel();
      items.value = [];
      error.value = null;
      if (allowed.value) void search(filter.value);
    },
    { flush: 'sync' },
  );
  onMounted(() => void search(filter.value));
  onScopeDispose(() => {
    revision += 1;
    latest.cancel();
  });
  return { filter, items, error, search };
}
