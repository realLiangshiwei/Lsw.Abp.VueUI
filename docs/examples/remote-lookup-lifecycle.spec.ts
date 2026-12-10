import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ABP_INJECTOR_KEY,
  ConfigStateService,
  createInjector,
  LocalizationService,
  provideAbpCore,
  withOptions,
  type Injector,
  type PagedResultDto,
} from '@lsw-abpvue/core';
import { IdentityUserService, type IdentityUserDto } from '@lsw-abpvue/identity/proxy';
import { provideThemeBasicComponents } from '@lsw-abpvue/theme-basic';
import { nextTick } from 'vue';
import RemoteUserLookup from './RemoteUserLookup.vue';

const mounted: { view: VueWrapper; scope: Injector }[] = [];
afterEach(() => {
  for (const { view, scope } of mounted.splice(0)) {
    view.unmount();
    scope.destroy();
  }
  vi.useRealTimers();
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((done, fail) => {
    resolve = done;
    reject = fail;
  });
  return { promise, resolve, reject };
}

function user(id: string, userName: string): IdentityUserDto {
  return {
    id,
    userName,
    emailConfirmed: false,
    phoneNumberConfirmed: false,
    isActive: true,
    lockoutEnabled: true,
    accessFailedCount: 0,
    entityVersion: 0,
  };
}

const changes = ['user', 'tenant', 'permission', 'logout'] as const;
type ContextChange = (typeof changes)[number];

function changeContext(scope: Injector, kind: ContextChange): void {
  const config = scope.get(ConfigStateService);
  const state = config.snapshot();
  config.setState({
    ...state,
    ...(kind === 'user' ? { currentUser: { ...state.currentUser, id: 'visitor-b' } } : {}),
    ...(kind === 'tenant' ? { currentTenant: { ...state.currentTenant, id: 'tenant-b' } } : {}),
    ...(kind === 'permission' ? { auth: { grantedPolicies: {} } } : {}),
    ...(kind === 'logout' ? { currentUser: { ...state.currentUser, isAuthenticated: false } } : {}),
  });
}

function render(
  get = vi.fn<IdentityUserService['get']>().mockResolvedValue(user('visitor-a', 'Current visitor')),
  getList = vi.fn<IdentityUserService['getList']>().mockResolvedValue({ items: [], totalCount: 0 }),
) {
  const scope = createInjector([
    provideAbpCore(
      withOptions({
        environment: {
          production: false,
          application: { name: 'Remote user lookup' },
          apis: { default: { url: 'http://localhost' } },
        },
      }),
    ),
    provideThemeBasicComponents(),
    { provide: IdentityUserService, useValue: { get, getList } },
  ]);
  const config = scope.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    currentUser: { ...config.snapshot().currentUser, id: 'visitor-a', isAuthenticated: true },
    currentTenant: { id: 'tenant-a', isAvailable: true },
    auth: { grantedPolicies: { 'AbpIdentity.Users': true } },
  });
  const view = mount(RemoteUserLookup, {
    global: {
      provide: { [ABP_INJECTOR_KEY]: scope },
      mocks: { $t: scope.get(LocalizationService).t },
    },
  });
  mounted.push({ view, scope });
  return { view, scope, get, getList };
}

function input(view: VueWrapper): HTMLInputElement {
  return view.get('[role="combobox"]').element as HTMLInputElement;
}

async function search(view: VueWrapper, term: string): Promise<void> {
  await view.get('[role="combobox"]').setValue(term);
  await vi.advanceTimersByTimeAsync(300);
  await flushPromises();
}

describe('remote lookup context ownership', () => {
  it('loads the initial visitor and selects a user from search results', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const getList = vi.fn<IdentityUserService['getList']>().mockResolvedValue({
      items: [user('selected-user', 'Selected user')],
      totalCount: 1,
    });
    const { view } = render(undefined, getList);
    await flushPromises();
    expect(input(view).value).toBe('Current visitor');
    await search(view, 'Selected');
    await view.get('[role="option"]').trigger('click');
    expect(input(view).value).toBe('Selected user');
    expect(view.get('output').text()).toBe('Assigned user id: selected-user');
  });

  it.each(changes)('clears a loaded selection after a %s change', async kind => {
    const current = deferred<IdentityUserDto>();
    const get = vi
      .fn<IdentityUserService['get']>()
      .mockResolvedValueOnce(user('visitor-a', 'Previous selection'))
      .mockReturnValue(current.promise);
    const { view, scope } = render(get);
    await flushPromises();
    expect(input(view).value).toBe('Previous selection');

    changeContext(scope, kind);
    await nextTick();

    expect(input(view).value).toBe('');
    expect(view.get('output').text()).toBe('Assigned user id: none');
    if (kind === 'permission' || kind === 'logout') {
      expect(input(view).disabled).toBe(true);
      expect(get).toHaveBeenCalledTimes(1);
    } else {
      const id = kind === 'user' ? 'visitor-b' : 'visitor-a';
      expect(get.mock.lastCall?.[0]).toBe(id);
      current.resolve(user(id, 'Current selection'));
      await flushPromises();
      expect(input(view).value).toBe('Current selection');
    }
  });

  it.each(changes)(
    'retires an old detail response after a %s change even when transport ignores abort',
    async kind => {
      const previous = deferred<IdentityUserDto>();
      const current = deferred<IdentityUserDto>();
      const get = vi
        .fn<IdentityUserService['get']>()
        .mockReturnValueOnce(previous.promise)
        .mockReturnValue(current.promise);
      const { view, scope } = render(get);
      const previousSignal = get.mock.calls[0]?.[1]?.signal;

      changeContext(scope, kind);
      previous.resolve(user('visitor-a', 'Obsolete visitor'));
      await flushPromises();

      expect(previousSignal?.aborted).toBe(true);
      expect(input(view).value).toBe('');
      expect(view.get('output').text()).toBe('Assigned user id: none');
      expect(view.find('[role="alert"]').exists()).toBe(false);
      if (kind === 'user' || kind === 'tenant') {
        expect(input(view).disabled).toBe(true);
        current.resolve(user(kind === 'user' ? 'visitor-b' : 'visitor-a', 'Current visitor'));
        await flushPromises();
        expect(input(view).value).toBe('Current visitor');
        expect(input(view).disabled).toBe(false);
      }
    },
  );

  it.each(changes)(
    'cancels search candidates after a %s change and rejects late results',
    async kind => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      const previous = deferred<PagedResultDto<IdentityUserDto>>();
      const current = deferred<IdentityUserDto>();
      const get = vi
        .fn<IdentityUserService['get']>()
        .mockResolvedValueOnce(user('visitor-a', 'Previous visitor'))
        .mockReturnValue(current.promise);
      const getList = vi.fn<IdentityUserService['getList']>().mockReturnValue(previous.promise);
      const { view, scope } = render(get, getList);
      await flushPromises();
      await search(view, 'Obsolete');
      const previousSignal = getList.mock.calls[0]?.[1]?.signal;

      changeContext(scope, kind);
      previous.resolve({ items: [user('obsolete-user', 'Obsolete candidate')], totalCount: 1 });
      await flushPromises();

      expect(previousSignal?.aborted).toBe(true);
      expect(view.findAll('[role="option"]')).toHaveLength(0);
      expect(input(view).value).toBe('');
      expect(view.get('output').text()).toBe('Assigned user id: none');
    },
  );

  it('removes already displayed candidates when the tenant changes', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const get = vi
      .fn<IdentityUserService['get']>()
      .mockResolvedValueOnce(user('visitor-a', 'Previous visitor'))
      .mockReturnValue(new Promise(() => {}));
    const getList = vi.fn<IdentityUserService['getList']>().mockResolvedValue({
      items: [user('previous-user', 'Previous candidate')],
      totalCount: 1,
    });
    const { view, scope } = render(get, getList);
    await flushPromises();
    await search(view, 'Previous');
    expect(view.get('[role="option"]').text()).toBe('Previous candidate');

    changeContext(scope, 'tenant');
    await nextTick();

    expect(view.findAll('[role="option"]')).toHaveLength(0);
    expect(input(view).value).toBe('');
  });

  it('keeps an old search failure out of the active context', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const previous = deferred<PagedResultDto<IdentityUserDto>>();
    const getList = vi
      .fn<IdentityUserService['getList']>()
      .mockReturnValueOnce(previous.promise)
      .mockResolvedValue({ items: [], totalCount: 0 });
    const { view, scope } = render(undefined, getList);
    await flushPromises();
    await search(view, 'Previous');
    changeContext(scope, 'user');
    await flushPromises();
    await search(view, 'Current');
    previous.reject(new TypeError('Previous search failed'));
    await flushPromises();

    expect(view.text()).not.toContain('Search failed. Edit the query to retry.');
    expect(view.get('[role="listbox"]').text()).toBe('No matching user');
  });
});
