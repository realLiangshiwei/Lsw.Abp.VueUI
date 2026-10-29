import {
  AbpHttpError,
  ConfigStateService,
  EnvironmentService,
  inject,
  LocalizationService,
  PermissionService,
  SessionStateService,
  useListService,
  WindowService,
} from '@lsw-abpvue/core';
import { FILE_MANAGEMENT_FEATURES } from '@lsw-abpvue/file-management/common';
import { FileManagementPolicyNames as Policy } from '@lsw-abpvue/file-management/config';
import {
  DirectoryDescriptorService,
  FileDescriptorService,
  type DirectoryContentDto,
  type DirectoryDescriptorInfoDto,
  type StorageSizeInfoDto,
} from '@lsw-abpvue/file-management/proxy';
import {
  HttpErrorHandlerService,
  ConfirmationService,
  ConfirmationStatus,
  ToasterService,
  type AbpTreeNode,
} from '@lsw-abpvue/theme-shared';
import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { uncertainWrite } from './files.js';

export const ROOT_ID = 'ROOT_ID';
export type FileAction = 'view' | 'edit' | 'move' | 'delete' | 'share' | 'permissions';
export type FileDialog = 'create' | 'rename' | 'move' | 'share' | 'permissions';

export function useFileManagement() {
  const directories = inject(DirectoryDescriptorService);
  const files = inject(FileDescriptorService);
  const config = inject(ConfigStateService);
  const session = inject(SessionStateService);
  const permission = inject(PermissionService);
  const features = inject(FILE_MANAGEMENT_FEATURES);
  const localization = inject(LocalizationService);
  const errors = inject(HttpErrorHandlerService);
  const confirmation = inject(ConfirmationService);
  const toaster = inject(ToasterService);
  const platform = inject(WindowService);
  const environment = inject(EnvironmentService);
  const router = useRouter();
  const route = useRoute();
  const context = computed(() =>
    JSON.stringify([
      config.snapshot().currentUser.id,
      config.snapshot().currentUser.isAuthenticated,
      config.snapshot().currentTenant.id,
      session.getTenant()?.id,
      config.snapshot().auth.grantedPolicies,
      features.value.enable,
    ]),
  );
  const allowed = computed(
    () =>
      config.snapshot().currentUser.isAuthenticated &&
      (session.getTenant()?.id ?? null) === (config.snapshot().currentTenant.id ?? null) &&
      features.value.enable &&
      permission.isGranted(Policy.DirectoryDescriptor),
  );
  let lifetime = new AbortController();
  const signal = () => lifetime.signal;
  const folderId = computed(() =>
    typeof route.query.directory === 'string' ? route.query.directory : null,
  );
  const path = shallowRef<DirectoryDescriptorInfoDto[]>([]);
  const children = shallowRef(new Map<string, DirectoryDescriptorInfoDto[]>());
  const childRequests = new Map<string, symbol>();
  const treeError = ref(false);
  const treeBusy = ref(false);
  const expanded = ref<string[]>([ROOT_ID]);
  const storage = shallowRef<StorageSizeInfoDto>();
  const storageError = ref(false);
  const dialog = ref<FileDialog>();
  const target = shallowRef<DirectoryContentDto>();
  const createParentId = ref<string | null>(null);
  const moveToId = ref<string | null>(null);
  const uploadVisible = ref(false);
  const droppedFiles = shallowRef<File[]>([]);
  const busy = ref(false);
  const uncertain = ref(false);
  const downloading = ref<string>();
  const current = computed(() => path.value.at(-1));
  const canCreate = (
    file: boolean,
    directory: DirectoryDescriptorInfoDto | null | undefined = current.value,
  ) =>
    allowed.value &&
    (!folderId.value || directory !== undefined) &&
    (permission.isGranted(file ? Policy.FileDescriptorCreate : Policy.DirectoryDescriptorCreate) ||
      Boolean(directory?.canAdd));

  function can(action: FileAction, record: DirectoryContentDto): boolean {
    if (!allowed.value || !record.id) return false;
    const group = record.isDirectory ? 'DirectoryDescriptor' : 'FileDescriptor';
    if (action === 'share')
      return !record.isDirectory && permission.isGranted(Policy.FileDescriptorShare);
    if (action === 'permissions') return permission.isGranted(Policy[`${group}ManagePermissions`]);
    if (action === 'view')
      return record.isDirectory || permission.isGranted(Policy.FileDescriptor) || record.canView;
    const suffix = action === 'delete' ? 'Delete' : 'Update';
    const flag =
      action === 'edit' ? record.canEdit : action === 'move' ? record.canMove : record.canDelete;
    return permission.isGranted(Policy[`${group}${suffix}`]) || flag;
  }

  async function loadChildren(
    id: string | null,
    own = signal(),
  ): Promise<DirectoryDescriptorInfoDto[]> {
    const key = id ?? ROOT_ID;
    const request = Symbol();
    childRequests.set(key, request);
    const result = await directories.getList(id, { signal: own });
    if (!own.aborted && childRequests.get(key) === request)
      children.value = new Map(children.value).set(key, result.items);
    return result.items;
  }

  function asRecord(directory: DirectoryDescriptorInfoDto): DirectoryContentDto {
    return { ...directory, isDirectory: true, size: 0, shared: false, canView: true };
  }

  const directoryMap = computed(
    () => new Map([...children.value.values()].flat().map(item => [item.id, item])),
  );
  const tree = computed<AbpTreeNode[]>(() => {
    function nodes(id: string, ancestors: ReadonlySet<string>): AbpTreeNode[] {
      return [...(children.value.get(id) ?? [])]
        .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? '', undefined, { numeric: true }))
        .filter(item => !ancestors.has(item.id))
        .map(item => ({
          id: item.id,
          label: item.name ?? '',
          children: children.value.has(item.id)
            ? nodes(item.id, new Set([...ancestors, item.id]))
            : item.hasChildren
              ? [{ id: `pending:${item.id}`, label: localization.t('AbpUi::LoadingWithThreeDot') }]
              : [],
        }));
    }
    return [
      {
        id: ROOT_ID,
        label: localization.t('FileManagement::AllFiles'),
        children: nodes(ROOT_ID, new Set()),
      },
    ];
  });

  async function expand(ids: string[]): Promise<void> {
    const own = signal();
    expanded.value = ids;
    try {
      await Promise.all(
        ids
          .filter(id => !children.value.has(id) && !id.startsWith('pending:'))
          .map(id => loadChildren(id === ROOT_ID ? null : id, own)),
      );
      if (!own.aborted) treeError.value = false;
    } catch {
      if (!own.aborted) treeError.value = true;
    }
  }

  async function refreshTree(): Promise<void> {
    const own = signal();
    treeBusy.value = true;
    try {
      await Promise.all(
        [...new Set([ROOT_ID, ...expanded.value, ...path.value.map(item => item.id)])]
          .filter(id => !id.startsWith('pending:'))
          .map(id => loadChildren(id === ROOT_ID ? null : id, own)),
      );
      if (!own.aborted) treeError.value = false;
    } catch {
      if (!own.aborted) treeError.value = true;
    } finally {
      if (!own.aborted) treeBusy.value = false;
    }
  }

  async function refreshStorage(): Promise<void> {
    const own = signal();
    try {
      const value = await files.getStorageSizeInfo({ signal: own });
      if (!own.aborted) {
        storage.value = value;
        storageError.value = false;
      }
    } catch {
      if (!own.aborted) storageError.value = true;
    }
  }

  async function resolvePath(id: string | null, own: AbortSignal): Promise<void> {
    const result: DirectoryDescriptorInfoDto[] = [];
    const visited = new Set<string>();
    let next = id;
    while (next && !visited.has(next) && !own.aborted) {
      visited.add(next);
      const descriptor = await directories.get(next, { signal: own });
      const siblings = await loadChildren(descriptor.parentId ?? null, own);
      const info = siblings.find(item => item.id === next);
      if (!info) break;
      result.unshift(info);
      next = descriptor.parentId ?? null;
    }
    if (!own.aborted) {
      path.value = result;
      expanded.value = [
        ...new Set([...expanded.value, ...result.slice(0, -1).map(item => item.id)]),
      ];
    }
  }

  const list = useListService({ maxResultCount: 20, sortKey: 'name', sortOrder: 'asc' });
  const source = list.hookToQuery(async (query, requestSignal) => {
    if (!allowed.value) return { items: [], totalCount: 0 };
    const own = AbortSignal.any([requestSignal, signal()]);
    const id = folderId.value;
    await resolvePath(id, own);
    return directories.getContent({ ...query, id }, { signal: own });
  });

  watch(source.totalCount, total => {
    const lastPage = Math.max(0, Math.ceil(total / list.maxResultCount.value) - 1);
    if (list.page.value > lastPage) list.page.value = lastPage;
  });

  function navigate(id: string | null): void {
    if (!allowed.value || id?.startsWith('pending:')) return;
    void router.push({ query: { ...route.query, directory: id || undefined } });
  }

  function openDialog(
    kind: FileDialog,
    record?: DirectoryContentDto,
    parentId = folderId.value,
  ): void {
    if (busy.value || uncertain.value) return;
    if (
      kind === 'create'
        ? !canCreate(false, parentId ? (directoryMap.value.get(parentId) ?? null) : null)
        : !record || !can(kind === 'rename' ? 'edit' : kind, record)
    )
      return;
    createParentId.value = parentId;
    moveToId.value = null;
    target.value = record;
    dialog.value = kind;
  }

  function openUpload(selected: File[] = []): void {
    if (busy.value || uncertain.value || !canCreate(true)) return;
    droppedFiles.value = selected;
    uploadVisible.value = true;
  }

  async function changed(): Promise<void> {
    list.getWithoutPageReset();
    await Promise.all([refreshTree(), refreshStorage()]);
  }

  async function recover(): Promise<void> {
    await refreshTree();
    if (!treeError.value) {
      uncertain.value = false;
      dialog.value = undefined;
    }
    list.getWithoutPageReset();
    void refreshStorage();
  }

  async function remove(record: DirectoryContentDto): Promise<void> {
    if (!record.id || !can('delete', record) || busy.value || uncertain.value) return;
    const own = signal();
    const answer = await confirmation.warn(
      record.isDirectory
        ? 'FileManagement::DirectoryDeleteConfirmationMessage'
        : 'FileManagement::FileDeleteConfirmationMessage',
      record.name ?? 'FileManagement::AreYouSure',
    );
    if (own.aborted || answer !== ConfirmationStatus.confirm || !can('delete', record)) return;
    busy.value = true;
    try {
      await (record.isDirectory ? directories : files).delete(record.id, {
        signal: own,
        skipHandleError: true,
      });
      if (own.aborted) return;
      toaster.success('FileManagement::SuccessfullyDeleted');
      if (path.value.some(item => item.id === record.id)) navigate(null);
      await changed();
    } catch (error) {
      if (!own.aborted) {
        uncertain.value = uncertainWrite(error);
        if (error instanceof AbpHttpError) errors.handle(error);
      }
    } finally {
      if (!own.aborted) busy.value = false;
    }
  }

  async function download(record: DirectoryContentDto): Promise<void> {
    if (!record.id || !can('view', record) || record.isDirectory || downloading.value) return;
    const own = signal();
    downloading.value = record.id;
    try {
      const result = await files.getDownloadToken(record.id, { signal: own });
      if (!own.aborted && result.token) {
        const base = environment.getApiUrl('FileManagement').replace(/\/$/, '');
        platform.open(
          `${base}/api/file-management/file-descriptor/download/${encodeURIComponent(record.id)}?token=${encodeURIComponent(result.token)}`,
          '_self',
        );
      }
    } finally {
      if (!own.aborted) downloading.value = undefined;
    }
  }

  function open(record: DirectoryContentDto): void {
    if (record.isDirectory) navigate(record.id ?? null);
    else
      void download(record).catch(() => {
        /* The request layer reports download failures. */
      });
  }

  watch(folderId, () => {
    source.items.value = [];
    source.error.value = null;
    path.value = [];
    list.filter.value = '';
    list.get();
  });
  watch(
    context,
    () => {
      lifetime.abort();
      lifetime = new AbortController();
      source.items.value = [];
      source.error.value = null;
      list.totalCount.value = 0;
      children.value = new Map();
      childRequests.clear();
      path.value = [];
      expanded.value = [ROOT_ID];
      storage.value = undefined;
      storageError.value = false;
      treeError.value = false;
      treeBusy.value = false;
      target.value = undefined;
      dialog.value = undefined;
      uploadVisible.value = false;
      droppedFiles.value = [];
      busy.value = false;
      uncertain.value = false;
      downloading.value = undefined;
      if (folderId.value) navigate(null);
      list.get();
      if (allowed.value) {
        void refreshTree();
        void refreshStorage();
      }
    },
    { flush: 'sync' },
  );
  onScopeDispose(() => lifetime.abort());
  if (allowed.value) {
    void refreshTree();
    void refreshStorage();
  }

  return {
    allowed,
    context,
    signal,
    permission,
    folderId,
    path,
    current,
    directoryMap,
    tree,
    expanded,
    treeBusy,
    treeError,
    storage,
    storageError,
    list,
    ...source,
    dialog,
    target,
    createParentId,
    moveToId,
    uploadVisible,
    droppedFiles,
    busy,
    uncertain,
    downloading,
    can,
    canCreate,
    asRecord,
    loadChildren,
    expand,
    navigate,
    open,
    openDialog,
    openUpload,
    download,
    remove,
    changed,
    recover,
    refreshTree,
    refreshStorage,
  };
}
export type FileManagementWorkspace = ReturnType<typeof useFileManagement>;
