import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Component } from 'vue';
import {
  ABP_INJECTOR_KEY,
  APP_INITIALIZERS,
  ConfigStateService,
  createInjector,
  LocalizationService,
  provideAbpCore,
  RestService,
  withLocalizations,
  withOptions,
  type Injector,
} from '@lsw-abpvue/core';
import { provideThemeBasicComponents } from '@lsw-abpvue/theme-basic';
import { ToasterService } from '@lsw-abpvue/theme-shared';
import { identityExtensionsResolver } from '@lsw-abpvue/identity';
import { UserDetailsService } from './user-details.js';
import { ReportCommand } from './report-toolbar.js';
import { catalogExtensions } from './catalog-extensions.js';
import CatalogModulePage from './CatalogModulePage.vue';
import UsersReplacement from './UsersReplacement.vue';
import ContactProfileTab from './ContactProfileTab.vue';
import ListExample from './ListExample.vue';
import FormExample from './FormExample.vue';
import ModalFormExample from './ModalFormExample.vue';

let wrapper: VueWrapper | undefined;
let injector: Injector | undefined;
let testContainer: HTMLDivElement | undefined;
afterEach(() => {
  wrapper?.unmount();
  wrapper = undefined;
  testContainer?.remove();
  testContainer = undefined;
  injector?.destroy();
  injector = undefined;
});

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => (resolve = done));
  return { promise, resolve };
}

interface RequestInput {
  method: string;
  url: string;
  body?: unknown;
}
type Request = (
  input: RequestInput,
  options?: { signal?: AbortSignal | undefined },
) => Promise<unknown>;

function setup(request: Request): Injector {
  injector = createInjector([
    provideAbpCore(
      withOptions({
        environment: {
          production: false,
          application: { name: 'Lifecycle examples' },
          apis: { default: { url: 'http://localhost' } },
        },
      }),
      withLocalizations([
        {
          culture: 'en',
          resources: [
            { resourceName: 'AbpIdentity', texts: { 'DisplayName:Name': 'Name' } },
            { resourceName: 'AbpUi', texts: { New: 'New', Save: 'Save', Cancel: 'Cancel' } },
            { resourceName: 'BookStore', texts: { Books: 'Books' } },
          ],
        },
      ]),
    ),
    provideThemeBasicComponents(),
    { provide: RestService, useValue: { request } },
  ]);
  const config = injector.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    localization: {
      ...config.snapshot().localization,
      currentCulture: { ...config.snapshot().localization.currentCulture, cultureName: 'en' },
    },
    currentUser: { ...config.snapshot().currentUser, id: 'user-a', isAuthenticated: true },
    auth: {
      grantedPolicies: {
        'AbpIdentity.Users': true,
        'AbpIdentity.Users.Create': true,
        'AbpIdentity.Users.Update': true,
        'AbpIdentity.Users.Delete': true,
        'AbpIdentity.Users.ManagePermissions': true,
      },
    },
  });
  return injector;
}

function changeContext(scope: Injector, kind: 'user' | 'tenant' | 'permission'): void {
  const config = scope.get(ConfigStateService);
  const state = config.snapshot();
  config.setState({
    ...state,
    ...(kind === 'user' ? { currentUser: { ...state.currentUser, id: 'user-b' } } : {}),
    ...(kind === 'tenant' ? { currentTenant: { ...state.currentTenant, id: 'tenant-b' } } : {}),
    ...(kind === 'permission' ? { auth: { grantedPolicies: {} } } : {}),
  });
}

function render(component: Component, scope: Injector): VueWrapper {
  const localization = scope.get(LocalizationService);
  testContainer = document.createElement('div');
  document.body.append(testContainer);
  wrapper = mount(component, {
    attachTo: testContainer,
    global: { provide: { [ABP_INJECTOR_KEY]: scope }, mocks: { $t: localization.t } },
  });
  return wrapper;
}

async function clickCommand(view: VueWrapper, text: string, selector = 'button'): Promise<void> {
  const button = view.findAll(selector).find(candidate => candidate.text().endsWith(text));
  if (!button) throw new Error(`The command ${text} is not available.`);
  await button.trigger('click');
}

function registerCatalogue(scope: Injector): void {
  const registration = createInjector([catalogExtensions]);
  try {
    for (const initialize of registration.get(APP_INITIALIZERS)) scope.runInContext(initialize);
  } finally {
    registration.destroy();
  }
}

describe('documentation examples retire obsolete contexts', () => {
  it('still displays details and report feedback in the unchanged authorized context', async () => {
    const scope = setup(async input =>
      input.url === '/api/app/report'
        ? { total: 3 }
        : { id: 'current-user', userName: 'Current user' },
    );
    const details = scope.get(UserDetailsService);
    await details.show('current-user');
    expect(details.visible.value).toBe(true);
    expect(details.record.value?.userName).toBe('Current user');
    await scope.get(ReportCommand).run();
    expect(scope.get(ToasterService).toasts.value).toHaveLength(1);
  });

  it.each(['user', 'tenant', 'permission'] as const)(
    'does not reopen an old user detail after %s changes, even if the transport ignores abort',
    async kind => {
      const response = deferred<{ id: string; userName: string }>();
      const request = vi.fn(() => response.promise);
      const scope = setup(request);
      const details = scope.get(UserDetailsService);
      const pending = details.show('old-user');
      changeContext(scope, kind);
      response.resolve({ id: 'old-user', userName: 'Old context' });
      await pending;
      expect(details.visible.value).toBe(false);
      expect(details.record.value).toBeUndefined();
      if (kind === 'permission') {
        await details.show('another-user');
        expect(request).toHaveBeenCalledTimes(1);
      }
    },
  );

  it.each(['user', 'tenant', 'permission'] as const)(
    'does not toast a late report after %s changes',
    async kind => {
      const response = deferred<{ total: number }>();
      const scope = setup(() => response.promise);
      const pending = scope.get(ReportCommand).run();
      changeContext(scope, kind);
      response.resolve({ total: 812 });
      await pending;
      expect(scope.get(ToasterService).toasts.value).toEqual([]);
    },
  );

  it('does not toast a report after its owning injector is destroyed', async () => {
    const response = deferred<{ total: number }>();
    const scope = setup(() => response.promise);
    const toaster = scope.get(ToasterService);
    const pending = scope.get(ReportCommand).run();
    scope.destroy();
    injector = undefined;
    response.resolve({ total: 812 });
    await pending;
    expect(toaster.toasts.value).toEqual([]);
  });

  it('publishes only the new catalogue page after a tenant switch', async () => {
    const old = deferred<{ items: { id: string; name: string }[]; totalCount: number }>();
    const request = vi
      .fn<Request>()
      .mockReturnValueOnce(old.promise)
      .mockResolvedValue({
        items: [{ id: 'new', name: 'New tenant book' }],
        totalCount: 1,
      });
    const scope = setup(request);
    registerCatalogue(scope);
    const view = render(CatalogModulePage, scope);
    changeContext(scope, 'tenant');
    await flushPromises();
    old.resolve({ items: [{ id: 'old', name: 'Old tenant secret' }], totalCount: 1 });
    await flushPromises();
    expect(view.text()).toContain('New tenant book');
    expect(view.text()).not.toContain('Old tenant secret');
  });

  it('retires a pending catalogue editor and denies writes after access is revoked', async () => {
    const detail = deferred<{ id: string; name: string }>();
    const request = vi.fn<Request>(input =>
      input.url.endsWith('/book-a')
        ? detail.promise
        : Promise.resolve({ items: [{ id: 'book-a', name: 'Book A' }], totalCount: 1 }),
    );
    const scope = setup(request);
    registerCatalogue(scope);
    const view = render(CatalogModulePage, scope);
    await flushPromises();
    await clickCommand(view, 'Edit', 'tbody button');
    changeContext(scope, 'permission');
    detail.resolve({ id: 'book-a', name: 'Old detail' });
    await flushPromises();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(view.get('tbody').text()).not.toContain('Book A');
    await clickCommand(view, 'New book');
    await flushPromises();
    expect(request.mock.calls.every(([input]) => input.method === 'GET')).toBe(true);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('does not reopen a replacement user editor from details of the previous identity', async () => {
    const detail = deferred<{ id: string; userName: string }>();
    const request: Request = input => {
      if (input.url === '/api/identity/users/old') return detail.promise;
      if (input.url === '/api/identity/users')
        return Promise.resolve({ items: [{ id: 'old', userName: 'Old user' }], totalCount: 1 });
      return Promise.resolve({ items: [], totalCount: 0 });
    };
    const scope = setup(request);
    scope.runInContext(identityExtensionsResolver);
    const view = render(UsersReplacement, scope);
    await flushPromises();
    await clickCommand(view, 'Edit', 'tbody button');
    await flushPromises();
    changeContext(scope, 'user');
    detail.resolve({ id: 'old', userName: 'Old user' });
    await flushPromises();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('does not open an application catalogue draft from the previous tenant detail', async () => {
    const detail = deferred<{ id: string; name: string; category: string; price: number }>();
    const scope = setup(input =>
      input.url.endsWith('/old')
        ? detail.promise
        : Promise.resolve({
            items: [{ id: 'old', name: 'Old book', category: 'fiction', price: 10 }],
            totalCount: 1,
          }),
    );
    const view = render(ListExample, scope);
    await flushPromises();
    await clickCommand(view, 'Edit', 'tbody button');
    changeContext(scope, 'tenant');
    detail.resolve({ id: 'old', name: 'Old book', category: 'fiction', price: 10 });
    await flushPromises();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it('cannot save profile fields loaded for a previous user while the next profile is loading', async () => {
    const old = deferred<{ userName: string; email: string; phoneNumber: string }>();
    const current = deferred<{ userName: string; email: string; phoneNumber: string }>();
    const request = vi
      .fn<Request>()
      .mockReturnValueOnce(old.promise)
      .mockReturnValue(current.promise);
    const scope = setup(request);
    const view = render(ContactProfileTab, scope);
    changeContext(scope, 'user');
    old.resolve({ userName: 'old', email: 'old@example.test', phoneNumber: '111' });
    await flushPromises();
    expect((view.get('input').element as HTMLInputElement).value).toBe('');
    await view.get('form').trigger('submit');
    expect(request.mock.calls.every(([input]) => input.method === 'GET')).toBe(true);
    current.resolve({ userName: 'new', email: 'new@example.test', phoneNumber: '222' });
    await flushPromises();
    expect((view.get('input').element as HTMLInputElement).value).toBe('222');
  });

  it('preserves a new user form draft when an old create request resolves', async () => {
    const response = deferred<unknown>();
    const request = vi.fn<Request>(() => response.promise);
    const scope = setup(request);
    const view = render(FormExample, scope);
    await view.get('input').setValue('Old draft');
    await view.get('form').trigger('submit');
    expect(request.mock.calls[0]?.[0]).toMatchObject({
      method: 'POST',
      url: '/api/app/documentation-catalog',
      body: { name: 'Old draft', category: 'fiction', price: 0 },
    });
    changeContext(scope, 'user');
    await flushPromises();
    await view.get('input').setValue('New draft');
    response.resolve({});
    await flushPromises();
    expect((view.get('input').element as HTMLInputElement).value).toBe('New draft');
  });

  it('does not close a new tenant modal when an old save resolves', async () => {
    const response = deferred<unknown>();
    const scope = setup(() => response.promise);
    const view = render(ModalFormExample, scope);
    await clickCommand(view, 'New');
    await flushPromises();
    const oldInput = document.querySelector<HTMLInputElement>('[role="dialog"] input');
    if (!oldInput) throw new Error('The new-record modal did not open.');
    oldInput.value = 'Old draft';
    oldInput.dispatchEvent(new Event('input', { bubbles: true }));
    const save = [...document.querySelectorAll<HTMLButtonElement>('[role="dialog"] button')].find(
      button => button.textContent?.endsWith('Save'),
    );
    if (!save) throw new Error('The modal has no Save command.');
    save.click();
    await flushPromises();
    changeContext(scope, 'tenant');
    await clickCommand(view, 'New');
    await flushPromises();
    const newInput = document.querySelector<HTMLInputElement>('[role="dialog"] input');
    if (!newInput) throw new Error('The new tenant modal did not open.');
    newInput.value = 'New draft';
    newInput.dispatchEvent(new Event('input', { bubbles: true }));
    response.resolve({});
    await flushPromises();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(document.querySelector<HTMLInputElement>('[role="dialog"] input')?.value).toBe(
      'New draft',
    );
  });
});
