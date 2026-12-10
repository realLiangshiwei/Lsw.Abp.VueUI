import { mount, flushPromises, type VueWrapper } from '@vue/test-utils';
import {
  ABP_INJECTOR_KEY,
  ConfigStateService,
  createInjector,
  provideAbpCore,
  RestService,
  withOptions,
} from '@lsw-abpvue/core';
import type { HttpRequestConfig, Injector, RestConfig, PagedResultDto } from '@lsw-abpvue/core';
import { defineComponent, h, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import { useDocumentationSearch } from './foundation-requests';

interface CatalogueItem {
  id: string;
  name: string;
  category: string;
  price: number;
}
type SearchResult = PagedResultDto<CatalogueItem>;
interface DeferredRequest {
  signal: AbortSignal | undefined;
  resolve(result: SearchResult): void;
}

const mounted: { wrapper: VueWrapper; injector: Injector }[] = [];
afterEach(() => {
  for (const { wrapper, injector } of mounted.splice(0)) {
    wrapper.unmount();
    injector.destroy();
  }
});

function result(name: string): SearchResult {
  return { items: [{ id: name, name, category: 'fiction', price: 0 }], totalCount: 1 };
}

function mountSearch() {
  const requests: DeferredRequest[] = [];
  const rest: RestService = {
    request: <TBody, TResult>(_request: HttpRequestConfig<TBody>, options?: RestConfig) =>
      new Promise<TResult>(resolve => {
        // This deliberate transport substitute resolves even after cancellation.
        requests.push({
          signal: options?.signal,
          resolve: value => resolve(value as unknown as TResult),
        });
      }),
  };
  const injector = createInjector([
    provideAbpCore(
      withOptions({
        environment: {
          production: false,
          application: { name: 'Documentation', baseUrl: 'http://localhost' },
          apis: { default: { url: 'http://localhost' } },
        },
      }),
    ),
    { provide: RestService, useValue: rest },
  ]);
  const config = injector.get(ConfigStateService);
  config.setState({
    currentUser: {
      id: 'reader-a',
      isAuthenticated: true,
      emailVerified: false,
      phoneNumberVerified: false,
    },
    currentTenant: { id: 'tenant-a', isAvailable: true },
    auth: { grantedPolicies: { 'AbpIdentity.Users': true } },
  });
  const SearchPage = defineComponent({
    setup() {
      const search = useDocumentationSearch();
      return () =>
        h('section', [
          h('button', { onClick: () => void search.search('again') }, 'Search again'),
          h('output', search.items.value.map(item => item.name).join(', ')),
        ]);
    },
  });
  const wrapper = mount(SearchPage, {
    global: { provide: { [ABP_INJECTOR_KEY]: injector } },
  });
  mounted.push({ wrapper, injector });
  return { wrapper, config, requests };
}

describe('documentation search context ownership', () => {
  it('publishes a successful result for the active visitor', async () => {
    const { wrapper, requests } = mountSearch();
    expect(requests).toHaveLength(1);
    requests[0]?.resolve(result('Active catalogue'));
    await flushPromises();
    expect(wrapper.get('output').text()).toBe('Active catalogue');
  });

  it.each(['user', 'tenant', 'permission'] as const)(
    'clears old rows and rejects an obsolete response after a %s change',
    async change => {
      const { wrapper, config, requests } = mountSearch();
      requests[0]?.resolve(result('Previous catalogue'));
      await flushPromises();
      expect(wrapper.get('output').text()).toBe('Previous catalogue');
      await wrapper.get('button').trigger('click');
      expect(requests).toHaveLength(2);

      if (change === 'user') {
        requests[1]?.resolve(result('Obsolete response'));
        // Let useLatest return, then change the owner before the caller publishes it.
        await Promise.resolve();
      }
      const state = config.snapshot();
      config.setState({
        ...state,
        ...(change === 'user'
          ? { currentUser: { ...state.currentUser, id: 'reader-b' } }
          : change === 'tenant'
            ? { currentTenant: { ...state.currentTenant, id: 'tenant-b' } }
            : { auth: { grantedPolicies: { 'AbpIdentity.Users': false } } }),
      });
      await nextTick();
      expect(requests[1]?.signal?.aborted).toBe(true);
      expect(wrapper.get('output').text()).toBe('');
      if (change !== 'user') requests[1]?.resolve(result('Obsolete response'));
      await flushPromises();
      expect(wrapper.get('output').text()).toBe('');

      if (change === 'permission') {
        expect(requests).toHaveLength(2);
        await wrapper.get('button').trigger('click');
        expect(requests).toHaveLength(2);
        config.setState({
          ...config.snapshot(),
          auth: { grantedPolicies: { 'AbpIdentity.Users': true } },
        });
      }
      expect(requests).toHaveLength(3);
      requests[2]?.resolve(result('Current catalogue'));
      await flushPromises();
      expect(wrapper.get('output').text()).toBe('Current catalogue');
    },
  );
});
