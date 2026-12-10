import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ABP_INJECTOR_KEY,
  ConfigStateService,
  createInjector,
  LocalizationService,
  provideAbpCore,
  RestService,
  withOptions,
  type HttpRequestConfig,
  type Injector,
  type RestConfig,
} from '@lsw-abpvue/core';
import { provideThemeBasicComponents } from '@lsw-abpvue/theme-basic';
import { ToasterService } from '@lsw-abpvue/theme-shared';
import PrintingTab from './PrintingTab.vue';

let wrapper: VueWrapper | undefined;
let injector: Injector | undefined;
afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  injector?.destroy();
  injector = undefined;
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

type Request = (input: HttpRequestConfig, options?: RestConfig) => Promise<unknown>;
type ContextChange = 'user' | 'tenant' | 'permission';

function render(request: Request): { view: VueWrapper; scope: Injector } {
  const rest: RestService = {
    request: <TBody, TResult>(input: HttpRequestConfig<TBody>, options?: RestConfig) =>
      request(input, options) as Promise<TResult>,
  };
  injector = createInjector([
    provideAbpCore(
      withOptions({
        environment: {
          production: false,
          application: { name: 'Printing lifecycle' },
          apis: { default: { url: 'http://localhost' } },
        },
      }),
    ),
    provideThemeBasicComponents(),
    { provide: RestService, useValue: rest },
  ]);
  const config = injector.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    currentUser: { ...config.snapshot().currentUser, id: 'user-a', isAuthenticated: true },
    currentTenant: { id: 'tenant-a', isAvailable: true },
    auth: { grantedPolicies: { 'AbpIdentity.Users': true } },
  });
  wrapper = mount(PrintingTab, {
    global: {
      provide: { [ABP_INJECTOR_KEY]: injector },
      mocks: { $t: injector.get(LocalizationService).t },
    },
  });
  return { view: wrapper, scope: injector };
}

function changeContext(scope: Injector, kind: ContextChange): void {
  const config = scope.get(ConfigStateService);
  const state = config.snapshot();
  config.setState({
    ...state,
    ...(kind === 'user' ? { currentUser: { ...state.currentUser, id: 'user-b' } } : {}),
    ...(kind === 'tenant' ? { currentTenant: { ...state.currentTenant, id: 'tenant-b' } } : {}),
    ...(kind === 'permission' ? { auth: { grantedPolicies: {} } } : {}),
  });
}

describe('printing settings own their authenticated context', () => {
  it.each(['user', 'tenant', 'permission'] as const)(
    'ignores an old settings read after a %s change even if transport ignores abort',
    async kind => {
      const old = deferred<{ copies: number }>();
      const current = deferred<{ copies: number }>();
      const request = vi
        .fn<Request>()
        .mockReturnValueOnce(old.promise)
        .mockReturnValue(current.promise);
      const { view, scope } = render(request);
      changeContext(scope, kind);
      old.resolve({ copies: 19 });
      await flushPromises();
      expect((view.get('input').element as HTMLInputElement).value).toBe('1');
      await view.get('form').trigger('submit');
      expect(request.mock.calls.every(([input]) => input.method === 'GET')).toBe(true);
      if (kind === 'permission') {
        expect(request).toHaveBeenCalledTimes(1);
        expect((view.get('input').element as HTMLInputElement).disabled).toBe(true);
      } else {
        current.resolve({ copies: 3 });
        await flushPromises();
        expect((view.get('input').element as HTMLInputElement).value).toBe('3');
      }
    },
  );

  it.each(['user', 'tenant', 'permission'] as const)(
    'cannot submit the previous loaded draft after a %s change',
    async kind => {
      const current = deferred<{ copies: number }>();
      const request = vi
        .fn<Request>()
        .mockResolvedValueOnce({ copies: 4 })
        .mockReturnValue(current.promise);
      const { view, scope } = render(request);
      await flushPromises();
      await view.get('input').setValue('9');
      changeContext(scope, kind);
      await view.get('form').trigger('submit');
      expect(request.mock.calls.every(([input]) => input.method === 'GET')).toBe(true);
      expect((view.get('input').element as HTMLInputElement).value).toBe('1');
    },
  );

  it.each(['user', 'tenant', 'permission'] as const)(
    'does not refresh configuration or report an old save after a %s change',
    async kind => {
      const saved = deferred<{ copies: number }>();
      const current = deferred<{ copies: number }>();
      let reads = 0;
      const request = vi.fn<Request>(input => {
        if (input.method === 'PUT') return saved.promise;
        if (input.url === '/api/app/printing-settings')
          return reads++ === 0 ? Promise.resolve({ copies: 4 }) : current.promise;
        return Promise.resolve({});
      });
      const { view, scope } = render(request);
      await flushPromises();
      await view.get('input').setValue('7');
      await view.get('form').trigger('submit');
      changeContext(scope, kind);
      saved.resolve({ copies: 7 });
      await flushPromises();
      expect(
        request.mock.calls.filter(([input]) => input.url.includes('application-configuration')),
      ).toEqual([]);
      expect(scope.get(ToasterService).toasts.value).toEqual([]);
      expect(view.text()).not.toContain('Saved, but');
      expect((view.get('input').element as HTMLInputElement).value).toBe('1');
    },
  );

  it.each(['user', 'tenant', 'permission'] as const)(
    'does not report completion when %s changes during configuration refresh',
    async kind => {
      const configuration = deferred<unknown>();
      const current = deferred<{ copies: number }>();
      let reads = 0;
      const request = vi.fn<Request>(input => {
        if (input.url === '/api/abp/application-configuration') return configuration.promise;
        if (input.method === 'PUT') return Promise.resolve({ copies: 8 });
        return reads++ === 0 ? Promise.resolve({ copies: 4 }) : current.promise;
      });
      const { view, scope } = render(request);
      const oldConfiguration = scope.get(ConfigStateService).snapshot();
      await flushPromises();
      await view.get('input').setValue('8');
      await view.get('form').trigger('submit');
      await flushPromises();
      expect(
        request.mock.calls.filter(([input]) => input.url.includes('application-configuration')),
      ).toHaveLength(1);
      changeContext(scope, kind);
      configuration.resolve(oldConfiguration);
      await flushPromises();
      expect(scope.get(ToasterService).toasts.value).toEqual([]);
      expect(view.text()).not.toContain('Saved, but');
      expect((view.get('input').element as HTMLInputElement).value).toBe('1');
    },
  );

  it('saves and reports the current draft after loading its current context', async () => {
    const request = vi.fn<Request>(input => {
      if (input.url === '/api/abp/application-configuration')
        return Promise.resolve(scope.get(ConfigStateService).snapshot());
      return Promise.resolve({ copies: input.method === 'PUT' ? 8 : 4 });
    });
    const rendered = render(request);
    const scope = rendered.scope;
    const view = rendered.view;
    await flushPromises();
    await view.get('input').setValue('8');
    await view.get('form').trigger('submit');
    await flushPromises();
    expect(request.mock.calls.filter(([input]) => input.method === 'PUT')).toHaveLength(1);
    expect(request.mock.calls.find(([input]) => input.method === 'PUT')?.[0].body).toEqual({
      copies: 8,
    });
    expect(scope.get(ToasterService).toasts.value.map(toast => toast.message)).toEqual([
      'AbpUi::SavedSuccessfully',
    ]);
    expect(view.text()).not.toContain('Saved, but');
  });

  it('recovers a failed configuration refresh without submitting the confirmed save again', async () => {
    let refreshes = 0;
    const request = vi.fn<Request>(input => {
      if (input.url === '/api/abp/application-configuration') {
        refreshes += 1;
        return refreshes === 1
          ? Promise.reject(new Error('Configuration unavailable'))
          : Promise.resolve(scope.get(ConfigStateService).snapshot());
      }
      return Promise.resolve({ copies: 4 });
    });
    const rendered = render(request);
    const scope = rendered.scope;
    const view = rendered.view;
    await flushPromises();
    await view.get('input').setValue('8');
    await view.get('form').trigger('submit');
    await flushPromises();
    expect(view.text()).toContain('Saved, but application configuration could not be refreshed.');
    await view.get('form').trigger('submit');
    await flushPromises();
    expect(request.mock.calls.filter(([input]) => input.method === 'PUT')).toHaveLength(1);
    const retry = view.findAll('button').find(button => button.text() === 'Retry refresh');
    if (!retry) throw new Error('The refresh retry button was not rendered');
    await retry.trigger('click');
    await flushPromises();
    expect(refreshes).toBe(2);
    expect(request.mock.calls.filter(([input]) => input.method === 'PUT')).toHaveLength(1);
    expect(view.text()).not.toContain('Saved, but');
  });
});
