import { EntityProp, PropType, ToolbarAction } from '@lsw-abpvue/components';
import {
  ABP_INJECTOR_KEY,
  AbpHttpError,
  ConfigStateService,
  createInjector,
  LocalizationService,
  ReplaceableComponentsService,
  WindowService,
  type ProviderInput,
} from '@lsw-abpvue/core';
import { FILE_UPLOAD_OPTIONS } from '@lsw-abpvue/file-management/common';
import { FileManagementPolicyNames as Policy } from '@lsw-abpvue/file-management/config';
import {
  DirectoryDescriptorService,
  FileDescriptorService,
  type DirectoryContentDto,
  type DirectoryDescriptorInfoDto,
} from '@lsw-abpvue/file-management/proxy';
import {
  ConfirmationService,
  ConfirmationStatus,
  HttpErrorHandlerService,
} from '@lsw-abpvue/theme-shared';
import { plainTheme } from '@lsw-abpvue/theme-shared/testing';
import { flushPromises, mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, nextTick } from 'vue';
import { createMemoryHistory, createRouter } from 'vue-router';
import { FileManagementComponents as Keys } from '../enums/components.js';
import { provideFileManagement } from '../providers/file-management.provider.js';
import type { FileManagementConfigOptions } from '../tokens/extensions.token.js';
import AbpFileManagementPage from './AbpFileManagementPage.vue';

const folder: DirectoryDescriptorInfoDto = {
  id: 'folder',
  name: 'Documents',
  parentId: null,
  hasChildren: false,
  canAdd: true,
  canEdit: true,
  canMove: true,
  canDelete: true,
};
const file: DirectoryContentDto = {
  id: 'file',
  name: 'report.pdf',
  isDirectory: false,
  size: 2048,
  concurrencyStamp: 'list-stamp',
  shared: false,
  canView: true,
  canAdd: false,
  canEdit: true,
  canMove: true,
  canDelete: true,
};
const record: DirectoryContentDto = {
  ...folder,
  isDirectory: true,
  size: 0,
  shared: false,
  canView: true,
};
const mounted: VueWrapper[] = [];
const injectors: ReturnType<typeof createInjector>[] = [];
afterEach(() => {
  mounted.splice(0).forEach(view => view.unmount());
  injectors.splice(0).forEach(injector => injector.destroy());
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});
async function settle() {
  await flushPromises();
  await nextTick();
}
function deferred<T>() {
  let resolve: (value: T) => void = () => {};
  const promise = new Promise<T>(done => {
    resolve = done;
  });
  return { promise, resolve };
}
const failure = (status: number) =>
  new AbpHttpError({
    method: 'POST',
    url: '/test',
    status,
    statusText: 'Rejected',
    error: {
      message: 'Server refused the name',
      validationErrors: [{ message: 'Choose another name', members: ['name'] }],
    },
  });

async function render(
  options: {
    directory?: Partial<DirectoryDescriptorService> | undefined;
    files?: Partial<FileDescriptorService> | undefined;
    policies?: string[] | undefined;
    items?: DirectoryContentDto[] | undefined;
    path?: string | undefined;
    contributions?: FileManagementConfigOptions | undefined;
    providers?: ProviderInput[] | undefined;
  } = {},
) {
  const directories: DirectoryDescriptorService = {
    apiName: 'FileManagement',
    get: vi.fn(async id => ({
      id,
      name: 'Documents',
      parentId: null,
      concurrencyStamp: 'fresh-folder',
    })),
    getList: vi.fn(async id => ({ items: id ? [] : [folder] })),
    getContent: vi.fn(async () => ({
      items: options.items ?? [record, file],
      totalCount: (options.items ?? [record, file]).length,
    })),
    create: vi.fn(async input => ({ id: 'created', name: input.name, parentId: input.parentId })),
    rename: vi.fn(async (id, input) => ({ id, ...input })),
    move: vi.fn(async input => ({ id: input.id, parentId: input.newParentId })),
    delete: vi.fn(async () => {}),
    ...options.directory,
  };
  const files: FileDescriptorService = {
    apiName: 'FileManagement',
    get: vi.fn(async () => ({
      ...file,
      directoryId: null,
      concurrencyStamp: 'fresh-file',
      shareToken: 'share & token',
    })),
    getList: vi.fn(async () => ({ items: [] })),
    getPreInfo: vi.fn<FileDescriptorService['getPreInfo']>(async input =>
      input.map(item => ({ fileName: item.fileName, hasValidName: true, doesExist: false })),
    ),
    getStorageSizeInfo: vi.fn(async () => ({
      totalUsedSize: 2048,
      maxStorageSize: 8192,
      availableSize: 6144,
    })),
    getDownloadToken: vi.fn(async () => ({ token: 'download & token' })),
    download: vi.fn(async () => new Blob(['file'])),
    downloadShareFile: vi.fn(async () => new Blob(['file'])),
    getContent: vi.fn(async () => 'content'),
    create: vi.fn(async (_id, input) => ({ ...file, name: String(input.get('Name')) })),
    rename: vi.fn(async (id, input) => ({ ...file, id, ...input })),
    move: vi.fn(async input => ({ ...file, directoryId: input.newDirectoryId })),
    shareFile: vi.fn(async () => {}),
    delete: vi.fn(async () => {}),
    ...options.files,
  };
  const open = vi.fn();
  const injector = createInjector([
    ...plainTheme.providers,
    ...provideFileManagement(options.contributions),
    { provide: DirectoryDescriptorService, useValue: directories },
    { provide: FileDescriptorService, useValue: files },
    { provide: WindowService, useValue: { open, nativeWindow: undefined, downloadBlob: vi.fn() } },
    ...(options.providers ?? []),
  ]);
  injectors.push(injector);
  const config = injector.get(ConfigStateService);
  config.setState({
    ...config.snapshot(),
    currentUser: { ...config.snapshot().currentUser, id: 'operator', isAuthenticated: true },
    auth: {
      grantedPolicies: Object.fromEntries(
        (options.policies ?? Object.values(Policy)).map(key => [key, true]),
      ),
    },
  });
  vi.spyOn(injector.get(LocalizationService), 't').mockImplementation(key =>
    typeof key === 'string' ? key : (key.key ?? ''),
  );
  const handle = vi.spyOn(injector.get(HttpErrorHandlerService), 'handle').mockResolvedValue(null);
  vi.spyOn(injector.get(ConfirmationService), 'warn').mockResolvedValue(ConfirmationStatus.confirm);
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/file-management', component: defineComponent(() => () => null) }],
  });
  await router.push(options.path ?? '/file-management');
  const view = mount(AbpFileManagementPage, {
    attachTo: document.body,
    global: {
      plugins: [router],
      provide: { [ABP_INJECTOR_KEY]: injector },
      mocks: { $t: (key: string) => key },
    },
  });
  mounted.push(view);
  await settle();
  async function click(label: string, scope: Pick<DOMWrapper<Element>, 'findAll'> = view) {
    const button = scope.findAll('button').find(item => item.text().trim() === label);
    if (!button) throw new TypeError(`Missing button: ${label}`);
    await button.trigger('click');
    await settle();
  }
  function row(name: string) {
    const result = view
      .findAll('tbody tr, .abp-file-card')
      .find(item => item.text().includes(name));
    if (!result) throw new TypeError(`Missing row: ${name}`);
    return result;
  }
  async function action(name: string, label: string) {
    await click(label, row(name));
  }
  return { view, injector, config, router, directories, files, open, handle, click, row, action };
}

describe('file workspace', () => {
  it('switches views without changing the query, contributed cells or file operations', async () => {
    const { view, files, directories, action } = await render();
    expect(
      view.get('button[aria-label="::FileManagementUi:GridView"]').attributes('aria-pressed'),
    ).toBe('true');
    expect(view.find('table').exists()).toBe(false);
    expect(view.findAll('.abp-file-card')).toHaveLength(2);
    const reads = vi.mocked(directories.getContent).mock.calls.length;
    await view.get('button[aria-label="::FileManagementUi:ListView"]').trigger('click');
    await settle();
    expect(view.find('table').exists()).toBe(true);
    expect(view.findAll('th').at(-1)?.text()).toBe('AbpUi::Actions');
    expect(vi.mocked(directories.getContent).mock.calls.length).toBe(reads);
    await action('report.pdf', 'FileManagement::Rename');
    expect(files.get).toHaveBeenCalledWith('file', expect.anything());
  });

  it('distinguishes an empty folder from an unsuccessful search', async () => {
    const { view } = await render({ items: [] });
    expect(view.get('[role=status]').text()).toContain('::FileManagementUi:EmptyTitle');
    await view.get('input[type=search]').setValue('missing');
    await settle();
    expect(view.get('[role=status]').text()).toContain('::FileManagementUi:NoResults');
    expect(view.get('[role=status]').text()).not.toContain('FileManagement::UploadFiles');
  });

  it('offers a collapsible directory browser and closes it after folder selection', async () => {
    const { view } = await render();
    const toggle = view.get('button[aria-label="::FileManagementUi:Folders"]');
    await toggle.trigger('click');
    expect(toggle.attributes('aria-expanded')).toBe('true');
    const folderNode = view
      .findAll('[role=treeitem]')
      .find(
        node =>
          node.attributes('aria-label') === 'Documents' || node.text().startsWith('Documents'),
      );
    expect(folderNode).toBeDefined();
    await folderNode?.trigger('click');
    await settle();
    expect(toggle.attributes('aria-expanded')).toBe('false');
  });

  it('renders files, sizes and storage with an independent theme', async () => {
    const { view } = await render();
    expect(view.text()).toContain('report.pdf');
    expect(view.text()).toContain('2 KB');
    expect(view.get('progress').attributes('value')).toBe('2048');
    expect(view.findAll('[role=tree]')).toHaveLength(1);
  });
  it('treats a file name as text and lets contributors replace columns and add toolbar actions', async () => {
    const callback = vi.fn();
    const { view, click } = await render({
      items: [{ ...file, name: '<img src=x onerror=alert(1)>' }],
      contributions: {
        entityPropContributors: {
          [Keys.FolderContent]: [
            list =>
              list.addTail(
                new EntityProp({
                  name: 'marker',
                  displayName: 'Marker',
                  type: PropType.String,
                  valueResolver: () => 'Custom value',
                }),
              ),
          ],
        },
        toolbarActionContributors: {
          [Keys.FolderContent]: [
            list => list.addTail(new ToolbarAction({ text: 'Custom action', action: callback })),
          ],
        },
      },
    });
    expect(view.findAll('img')).toHaveLength(0);
    expect(view.text()).toContain('Custom value');
    await click('Custom action');
    expect(callback).toHaveBeenCalledOnce();
  });
  it('opens folders, resolves deep links and follows browser back navigation', async () => {
    const { click, router, directories, view } = await render();
    await click('Documents');
    expect(router.currentRoute.value.query.directory).toBe('folder');
    expect(directories.getContent).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'folder' }),
      expect.anything(),
    );
    expect(view.get('[aria-current=page]').text()).toBe('Documents');
    router.back();
    await settle();
    expect(router.currentRoute.value.query.directory).toBeUndefined();
  });
  it('requires global create at root while accepting resource Add in a folder', async () => {
    const { view, router } = await render({ policies: [Policy.DirectoryDescriptor] });
    expect(
      view.findAll('button').filter(item => item.text() === 'FileManagement::UploadFiles'),
    ).toHaveLength(0);
    await router.push('/file-management?directory=folder');
    await settle();
    expect(view.findAll('button').some(item => item.text() === 'FileManagement::UploadFiles')).toBe(
      true,
    );
  });
  it('uses resource flags for file actions and keeps Share separately authorized', async () => {
    const { row } = await render({ policies: [Policy.DirectoryDescriptor] });
    expect(row('report.pdf').text()).toContain('FileManagement::Rename');
    expect(row('report.pdf').text()).toContain('FileManagement::Download');
    expect(row('report.pdf').text()).not.toContain('FileManagement::Share');
    expect(row('report.pdf').text()).not.toContain('FileManagement::Permissions');
  });
  it('fetches a fresh concurrency stamp before renaming', async () => {
    const { action, view, files } = await render();
    await action('report.pdf', 'FileManagement::Rename');
    await view.get('[role=dialog] input').setValue('updated.pdf');
    await view.get('form').trigger('submit');
    await settle();
    expect(files.rename).toHaveBeenCalledWith(
      'file',
      { name: 'updated.pdf', concurrencyStamp: 'fresh-file' },
      expect.objectContaining({ skipHandleError: true }),
    );
    expect(view.find('[role=dialog]').exists()).toBe(false);
  });
  it('retains rejected names and backend field errors for correction', async () => {
    const rename = vi.fn().mockRejectedValueOnce(failure(403)).mockResolvedValue(file);
    const { action, view, files, handle } = await render({ files: { rename } });
    await action('report.pdf', 'FileManagement::Rename');
    await view.get('[role=dialog] input').setValue('conflict.pdf');
    await view.get('form').trigger('submit');
    await settle();
    expect(view.get('[role=dialog] input').element).toHaveProperty('value', 'conflict.pdf');
    expect(view.text()).toContain('Choose another name');
    expect(handle).toHaveBeenCalledOnce();
    await view.get('[role=dialog] input').setValue('fixed.pdf');
    await view.get('form').trigger('submit');
    await settle();
    expect(files.rename).toHaveBeenCalledTimes(2);
  });
  it('blocks uncertain writes until an authoritative reload', async () => {
    const rename = vi.fn().mockRejectedValue(failure(0));
    const { action, view, click } = await render({ files: { rename } });
    await action('report.pdf', 'FileManagement::Rename');
    await view.get('form').trigger('submit');
    await settle();
    expect(view.get('[role=dialog] button[type=submit]').attributes('disabled')).toBeDefined();
    await click('AbpUi::Refresh', view.get('[role=dialog]'));
    expect(view.get('[role=dialog] button[type=submit]').attributes('disabled')).toBeUndefined();
  });
  it('creates a directory in the current location', async () => {
    const { click, view, directories } = await render({
      path: '/file-management?directory=folder',
    });
    await click('FileManagement::CreateFolder');
    await view.get('form input').setValue('Invoices');
    await view.get('form').trigger('submit');
    await settle();
    expect(directories.create).toHaveBeenCalledWith(
      { name: 'Invoices', parentId: 'folder' },
      expect.anything(),
    );
  });
  it('prevents moving to the current parent and moves into an authorized directory', async () => {
    const { action, view, click, files } = await render();
    await action('report.pdf', 'FileManagement::Move');
    expect(view.get('[role=dialog] button[type=submit]').attributes('disabled')).toBeDefined();
    await click('Documents', view.get('[role=dialog]'));
    expect(view.get('[role=dialog] button[type=submit]').attributes('disabled')).toBeUndefined();
    await view.get('form').trigger('submit');
    await settle();
    expect(files.move).toHaveBeenCalledWith(
      { id: 'file', newDirectoryId: 'folder', concurrencyStamp: 'fresh-file' },
      expect.anything(),
    );
  });
  it('never allows a folder to be its own destination', async () => {
    const { action, view } = await render();
    await action('Documents', 'FileManagement::Move');
    const self = view.findAll('[role=dialog] button').find(item => item.text() === 'Documents');
    expect(self?.attributes('disabled')).toBeDefined();
  });
  it('confirms recursive deletion and refreshes storage after success', async () => {
    const { action, injector, directories, files } = await render();
    await action('Documents', 'AbpUi::Delete');
    expect(injector.get(ConfirmationService).warn).toHaveBeenCalledWith(
      'FileManagement::DirectoryDeleteConfirmationMessage',
      'Documents',
    );
    expect(directories.delete).toHaveBeenCalledWith('folder', expect.anything());
    expect(files.getStorageSizeInfo).toHaveBeenCalledTimes(2);
  });
  it('does not delete after a cancelled confirmation', async () => {
    const { action, injector, files } = await render();
    vi.mocked(injector.get(ConfirmationService).warn).mockResolvedValue(ConfirmationStatus.reject);
    await action('report.pdf', 'AbpUi::Delete');
    expect(files.delete).not.toHaveBeenCalled();
  });
  it('downloads through an encoded file-specific token', async () => {
    const { action, open } = await render();
    await action('report.pdf', 'FileManagement::Download');
    expect(open).toHaveBeenCalledWith(
      expect.stringContaining('/download/file?token=download%20%26%20token'),
      '_self',
    );
  });
  it('saves sharing once and shows a server-confirmed public link', async () => {
    const get = vi
      .fn()
      .mockResolvedValueOnce({ ...file, shared: false })
      .mockResolvedValue({ ...file, shared: true, shareToken: 'public & token' });
    const { action, view, files } = await render({ files: { get } });
    await action('report.pdf', 'FileManagement::Share');
    await view.get('[role=dialog] input[type=checkbox]').setValue(true);
    await view.get('form').trigger('submit');
    await settle();
    expect(files.shareFile).toHaveBeenCalledExactlyOnceWith('file', true, expect.anything());
    expect(view.get('[role=dialog] input[readonly]').element).toHaveProperty(
      'value',
      expect.stringContaining('public%20%26%20token'),
    );
    await view.get('[role=dialog] input[type=checkbox]').setValue(false);
    expect(view.find('[role=dialog] input[readonly]').exists()).toBe(false);
  });
  it('clears private data and aborts pending reads when the module becomes unavailable', async () => {
    const { config, view } = await render();
    config.setState({
      ...config.snapshot(),
      features: { values: { 'FileManagement.Enable': 'false' } },
    });
    await settle();
    expect(view.text()).not.toContain('report.pdf');
    expect(view.find('[role=dialog]').exists()).toBe(false);
  });
  it('discards a delayed folder response after navigation changes', async () => {
    const slow = deferred<{ items: DirectoryContentDto[]; totalCount: number }>();
    const getContent = vi
      .fn<DirectoryDescriptorService['getContent']>()
      .mockImplementation(async input =>
        input.id ? { items: [{ ...file, name: 'current.txt' }], totalCount: 1 } : slow.promise,
      );
    const { router, view } = await render({ directory: { getContent } });
    await router.push('/file-management?directory=folder');
    await settle();
    slow.resolve({ items: [{ ...file, name: 'old-private.txt' }], totalCount: 1 });
    await settle();
    expect(view.text()).toContain('current.txt');
    expect(view.text()).not.toContain('old-private.txt');
  });
  it('shows a retry for a failed read without presenting an empty folder', async () => {
    const { view } = await render({
      directory: { getContent: vi.fn().mockRejectedValue(failure(500)) },
    });
    expect(view.text()).toContain('AbpUi::ErrorLoadingDatatable');
    expect(view.text()).not.toContain('FileManagement::ThereIsNoData');
  });
  it('keeps refreshed folders when an older tree read arrives after a write', async () => {
    const slow = deferred<{ items: DirectoryDescriptorInfoDto[] }>();
    const getList = vi
      .fn<DirectoryDescriptorService['getList']>()
      .mockImplementationOnce(() => slow.promise)
      .mockResolvedValue({ items: [folder, { ...folder, id: 'created', name: 'Invoices' }] });
    const { view, click } = await render({ directory: { getList } });
    await click('FileManagement::CreateFolder');
    await view.get('form input').setValue('Invoices');
    await view.get('form').trigger('submit');
    await settle();
    expect(view.get('[role=tree]').text()).toContain('Invoices');

    slow.resolve({ items: [folder] });
    await settle();
    expect(view.get('[role=tree]').text()).toContain('Invoices');
  });
  it('supports replacement of the exact official folder content key', async () => {
    const { injector, view } = await render();
    injector.get(ReplaceableComponentsService).add({
      key: Keys.FolderContent,
      component: defineComponent(() => () => h('p', 'Replacement folder')),
    });
    await settle();
    expect(view.text()).toContain('Replacement folder');
    expect(view.find('table').exists()).toBe(false);
  });
});

describe('native file upload', () => {
  async function upload(options: Parameters<typeof render>[0] = {}) {
    const result = await render(options);
    await result.click('FileManagement::UploadFiles');
    async function select(names = ['first.txt', 'second.txt']) {
      const input = result.view.get('input[type=file]');
      Object.defineProperty(input.element, 'files', {
        configurable: true,
        value: names.map(name => new File(['contents'], name, { type: 'text/plain' })),
      });
      await input.trigger('change');
      await settle();
    }
    return {
      ...result,
      select,
      run: () => result.click('FileManagement::UploadFiles', result.view.get('[role=dialog]')),
    };
  }
  it('pre-checks names and sends each native file through the generated proxy', async () => {
    const { select, run, files, view } = await upload();
    await select();
    await run();
    expect(files.create).toHaveBeenCalledTimes(2);
    const form = vi.mocked(files.create).mock.calls[0]?.[1];
    expect(form?.get('Name')).toBe('first.txt');
    expect(form?.get('File')).toBeInstanceOf(File);
    expect(form?.get('OverrideExisting')).toBe('false');
    expect(view.get('[role=dialog] progress').attributes('value')).toBe('2');
  });
  it('shows file size without presenting the filename label as a pending status', async () => {
    const { select, view } = await upload();
    await select(['first.txt']);
    const entry = view.get('.abp-file-upload-list li');
    expect(entry.text()).toContain('8 B');
    expect(entry.text()).not.toContain('FileManagement::FileName');
    expect(entry.get('input[type=text]').attributes('aria-label')).toBe('FileManagement::FileName');
  });
  it('requires confirmation before replacing existing files', async () => {
    const getPreInfo = vi.fn(async () => [
      { fileName: 'first.txt', hasValidName: true, doesExist: true },
    ]);
    const { select, run, injector, files } = await upload({ files: { getPreInfo } });
    await select(['first.txt']);
    vi.mocked(injector.get(ConfirmationService).warn).mockResolvedValue(ConfirmationStatus.reject);
    await run();
    expect(files.create).not.toHaveBeenCalled();
  });
  it('preserves completed files when retrying a rejected upload', async () => {
    const create = vi
      .fn()
      .mockResolvedValueOnce(file)
      .mockRejectedValueOnce(failure(403))
      .mockResolvedValue(file);
    const { select, run, files, click, view } = await upload({ files: { create } });
    await select();
    await run();
    expect(view.text()).toContain('Server refused the name');
    await click('FileManagement::RetryUpload', view.get('[role=dialog]'));
    expect(files.create).toHaveBeenCalledTimes(3);
    expect(vi.mocked(files.create).mock.calls.map(call => call[1].get('Name'))).toEqual([
      'first.txt',
      'second.txt',
      'second.txt',
    ]);
  });
  it('rejects duplicate target names before sending anything', async () => {
    const { select, run, files, view } = await upload();
    await select(['same.txt', 'same.txt']);
    await run();
    expect(files.getPreInfo).not.toHaveBeenCalled();
    expect(view.text()).toContain('FileManagement::AlreadyExist');
  });
  it('keeps invalid server names editable', async () => {
    const { select, run, files, view } = await upload({
      files: {
        getPreInfo: vi.fn(async () => [
          { fileName: 'first.txt', hasValidName: false, doesExist: false },
        ]),
      },
    });
    await select(['first.txt']);
    await run();
    expect(files.create).not.toHaveBeenCalled();
    expect(view.text()).toContain('FileManagement::NotValidName');
    expect(view.get('[role=dialog] input[type=text]').attributes('disabled')).toBeUndefined();
  });
  it('enforces configured size, type and file count restrictions', async () => {
    const { select, run, files, view } = await upload({
      providers: [
        {
          provide: FILE_UPLOAD_OPTIONS,
          useValue: { maxNumberOfFiles: 1, maxFileSize: 1, allowedFileTypes: ['.pdf'] },
        },
      ],
    });
    await select();
    expect(view.text()).toContain('AbpValidation::The field {0} must be between {1} and {2}.');
    await select(['first.txt']);
    await run();
    expect(files.getPreInfo).not.toHaveBeenCalled();
    expect(view.text()).toContain('FileManagement::FileTooBig');
  });
  it('requires a fresh server read after an unknown upload outcome', async () => {
    const { select, run, view, click, files } = await upload({
      files: { create: vi.fn().mockRejectedValue(failure(0)) },
    });
    await select(['first.txt']);
    await run();
    expect(view.get('[role=dialog] button:last-child').attributes('disabled')).toBeDefined();
    await click('AbpUi::Refresh', view.get('[role=dialog]'));
    expect(files.getList).toHaveBeenCalled();
  });
  it('accepts a general MIME wildcard', async () => {
    const { select, run, files } = await upload({
      providers: [{ provide: FILE_UPLOAD_OPTIONS, useValue: { allowedFileTypes: ['*/*'] } }],
    });
    await select(['first.txt']);
    await run();
    expect(files.create).toHaveBeenCalledOnce();
  });
  it('closes a completed queue without an unsaved changes warning', async () => {
    const { select, run, click, view, injector } = await upload();
    await select(['first.txt']);
    await run();
    expect(
      view
        .get('[role=dialog]')
        .findAll('button')
        .some(button => button.text() === 'FileManagement::UploadFiles'),
    ).toBe(false);
    await click('FileManagement::Done', view.get('[role=dialog]'));
    expect(view.find('[role=dialog]').exists()).toBe(false);
    expect(injector.get(ConfirmationService).warn).not.toHaveBeenCalled();
  });
});
