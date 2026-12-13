import {
  ABP_INJECTOR_KEY,
  AbpHttpError,
  ConfigStateService,
  createInjector,
} from '@lsw-abpvue/core';
import {
  PermissionsService,
  type ResourcePermissionGrantInfoDto,
} from '@lsw-abpvue/permission-management/proxy';
import {
  ConfirmationService,
  ConfirmationStatus,
  HttpErrorHandlerService,
} from '@lsw-abpvue/theme-shared';
import { plainTheme } from '@lsw-abpvue/theme-shared/testing';
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import AbpResourcePermissionManagement from './AbpResourcePermissionManagement.vue';

const grant: ResourcePermissionGrantInfoDto = {
  providerName: 'U',
  providerKey: 'user-id',
  providerDisplayName: 'Reader',
  providerNameDisplayName: 'User',
  permissions: [{ name: 'View', displayName: 'View' }],
};
const views: VueWrapper[] = [];
const injectors: ReturnType<typeof createInjector>[] = [];
afterEach(() => {
  views.splice(0).forEach(view => view.unmount());
  injectors.splice(0).forEach(injector => injector.destroy());
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = '';
});
async function settle() {
  await flushPromises();
  await nextTick();
}
async function chooseTarget(view: VueWrapper) {
  vi.useFakeTimers();
  await view.get('[role=combobox]').setValue('New');
  await vi.advanceTimersByTimeAsync(310);
  await settle();
  await view.get('[role=option]').trigger('click');
  vi.useRealTimers();
}
async function render(overrides: Partial<PermissionsService> = {}) {
  const permissions: PermissionsService = {
    apiName: 'AbpPermissionManagement',
    get: vi.fn(async () => ({ groups: [] })),
    getByGroup: vi.fn(async () => ({ groups: [] })),
    update: vi.fn(async () => {}),
    getResource: vi.fn(async () => ({ permissions: [grant] })),
    getResourceDefinitions: vi.fn(async () => ({
      permissions: [
        { name: 'View', displayName: 'View' },
        { name: 'Edit', displayName: 'Edit' },
      ],
    })),
    getResourceProviderKeyLookupServices: vi.fn(async () => ({
      providers: [
        { name: 'U', displayName: 'User' },
        { name: 'R', displayName: 'Role' },
      ],
    })),
    getResourceByProvider: vi.fn(async () => ({
      permissions: [
        { name: 'View', displayName: 'View', isGranted: true },
        { name: 'Edit', displayName: 'Edit', isGranted: false },
      ],
    })),
    searchResourceProviderKey: vi.fn(async () => ({
      keys: [{ providerKey: 'new-user', providerDisplayName: 'New reader' }],
    })),
    updateResource: vi.fn(async () => {}),
    deleteResource: vi.fn(async () => {}),
    ...overrides,
  };
  const injector = createInjector([
    ...plainTheme.providers,
    { provide: PermissionsService, useValue: permissions },
  ]);
  injectors.push(injector);
  const handle = vi.spyOn(injector.get(HttpErrorHandlerService), 'handle').mockResolvedValue(null);
  const confirm = vi
    .spyOn(injector.get(ConfirmationService), 'warn')
    .mockResolvedValue(ConfirmationStatus.confirm);
  const view = mount(AbpResourcePermissionManagement, {
    attachTo: document.body,
    props: {
      visible: true,
      resourceName: 'Volo.FileManagement.FileDescriptor',
      resourceKey: 'file',
      resourceDisplayName: 'Document',
    },
    global: { provide: { [ABP_INJECTOR_KEY]: injector }, mocks: { $t: (key: string) => key } },
  });
  views.push(view);
  await settle();
  async function click(label: string) {
    const button = view.findAll('button').find(item => item.text() === label);
    if (!button) throw new TypeError(`Missing resource permission button ${label}.`);
    await button.trigger('click');
    await settle();
  }
  return { view, injector, permissions, handle, confirm, click };
}

describe('resource permissions', () => {
  it('loads the selected resource and displays its server-defined grants', async () => {
    const { view, permissions } = await render();
    expect(view.text()).toContain('Reader');
    expect(view.text()).toContain('View');
    expect(permissions.getResource).toHaveBeenCalledWith(
      'Volo.FileManagement.FileDescriptor',
      'file',
      expect.anything(),
    );
    expect(view.find('[role=dialog]').exists()).toBe(true);
  });
  it('reads and edits one provider without replacing other grants', async () => {
    const { view, click, permissions } = await render({
      getResourceDefinitions: async () => ({
        permissions: [{ name: 'View', allowedProviders: ['R'] }],
      }),
    });
    await click('AbpUi::Edit');
    const toggles = view.findAll('input[type=checkbox]');
    await toggles[2]?.setValue(true);
    await view.get('form').trigger('submit');
    await settle();
    expect(permissions.updateResource).toHaveBeenCalledExactlyOnceWith(
      'Volo.FileManagement.FileDescriptor',
      'file',
      { providerName: 'U', providerKey: 'user-id', permissions: ['View', 'Edit'] },
      expect.objectContaining({ skipHandleError: true }),
    );
    expect(view.emitted('saved')).toHaveLength(1);
    expect(permissions.getResource).toHaveBeenCalledTimes(2);
  });
  it('searches a provider and grants the selected server permission', async () => {
    const { click, view, permissions } = await render();
    await click('AbpPermissionManagement::AddResourcePermission');
    await chooseTarget(view);
    await view.findAll('input[type=checkbox]')[1]?.setValue(true);
    await view.get('form').trigger('submit');
    await settle();
    expect(permissions.searchResourceProviderKey).toHaveBeenCalledWith(
      'Volo.FileManagement.FileDescriptor',
      'U',
      'New',
      1,
      expect.anything(),
    );
    expect(permissions.updateResource).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      { providerName: 'U', providerKey: 'new-user', permissions: ['View'] },
      expect.anything(),
    );
  });
  it('keeps only grants available to the new provider after selecting all', async () => {
    const { click, view, permissions } = await render({
      getResourceDefinitions: async () => ({
        permissions: [
          { name: 'View' },
          { name: 'Download', allowedProviders: [] },
          { name: 'Annotate', allowedProviders: ['U'] },
          { name: 'Publish', allowedProviders: ['R'] },
        ],
      }),
    });
    await click('AbpPermissionManagement::AddResourcePermission');
    expect(view.text()).toContain('Annotate');
    expect(view.text()).not.toContain('Publish');
    await chooseTarget(view);
    await view.get('input[type=checkbox]').setValue(true);
    expect(view.get('button[type=submit]').attributes('disabled')).toBeUndefined();

    await view.get('select').setValue('R');
    expect(view.text()).not.toContain('Annotate');
    expect(view.text()).toContain('Publish');
    expect(view.get('button[type=submit]').attributes('disabled')).toBeDefined();
    await chooseTarget(view);
    await view.get('form').trigger('submit');
    await settle();
    expect(permissions.updateResource).toHaveBeenCalledWith(
      expect.anything(),
      expect.anything(),
      { providerName: 'R', providerKey: 'new-user', permissions: ['View', 'Download'] },
      expect.anything(),
    );
  });
  it('does not create an empty grant when no permission is available', async () => {
    const { click, view, permissions } = await render({
      getResourceDefinitions: async () => ({
        permissions: [{ name: 'Publish', allowedProviders: ['R'] }],
      }),
    });
    await click('AbpPermissionManagement::AddResourcePermission');
    await chooseTarget(view);
    await view.get('input[type=checkbox]').setValue(true);
    expect(view.get('button[type=submit]').attributes('disabled')).toBeDefined();
    await view.get('form').trigger('submit');
    await settle();
    expect(permissions.updateResource).not.toHaveBeenCalled();
  });
  it('confirms removal of a provider grant', async () => {
    const { click, permissions, confirm } = await render();
    await click('AbpUi::Delete');
    expect(confirm).toHaveBeenCalledWith(
      'AbpPermissionManagement::ResourcePermissionDeletionConfirmationMessage',
      'Reader',
    );
    expect(permissions.deleteResource).toHaveBeenCalledExactlyOnceWith(
      'Volo.FileManagement.FileDescriptor',
      'file',
      'U',
      'user-id',
      expect.anything(),
    );
  });
  it('preserves edits after a known business rejection', async () => {
    const error = new AbpHttpError({
      method: 'PUT',
      url: '/test',
      status: 403,
      statusText: 'Rejected',
      error: { message: 'Denied' },
    });
    const { click, view, handle, permissions } = await render({
      updateResource: vi.fn().mockRejectedValueOnce(error).mockResolvedValue(undefined),
    });
    await click('AbpUi::Edit');
    await view.get('form').trigger('submit');
    await settle();
    expect(handle).toHaveBeenCalledExactlyOnceWith(error);
    expect(view.find('form').exists()).toBe(true);
    await view.get('form').trigger('submit');
    await settle();
    expect(permissions.updateResource).toHaveBeenCalledTimes(2);
  });
  it('requires a read before retrying an unknown write', async () => {
    const error = new AbpHttpError({
      method: 'PUT',
      url: '/test',
      status: 0,
      statusText: 'Offline',
    });
    const { click, view } = await render({ updateResource: vi.fn().mockRejectedValue(error) });
    await click('AbpUi::Edit');
    await view.get('form').trigger('submit');
    await settle();
    expect(view.get('button[type=submit]').attributes('disabled')).toBeDefined();
    await click('AbpUi::Refresh');
    expect(view.find('form').exists()).toBe(false);
  });
  it('shows a recoverable read error', async () => {
    const { view, click, permissions } = await render({
      getResource: vi
        .fn()
        .mockRejectedValueOnce(new TypeError('Offline'))
        .mockResolvedValue({ permissions: [grant] }),
    });
    expect(view.text()).toContain('AbpPermissionManagement::ErrorLoadingPermissions');
    await click('AbpUi::Refresh');
    expect(view.text()).toContain('Reader');
    expect(permissions.getResource).toHaveBeenCalledTimes(2);
  });
  it('closes and clears previous grants on an identity context change', async () => {
    const { view, injector } = await render();
    const config = injector.get(ConfigStateService);
    config.setState({
      ...config.snapshot(),
      currentUser: { ...config.snapshot().currentUser, id: 'other' },
    });
    await settle();
    expect(view.emitted('update:visible')?.at(-1)).toEqual([false]);
    expect(view.text()).not.toContain('Reader');
  });
});
