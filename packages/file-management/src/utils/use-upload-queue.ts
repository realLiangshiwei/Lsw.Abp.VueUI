import { AbpHttpError, CookieService, inject, LocalizationService } from '@lsw-abpvue/core';
import { FILE_UPLOAD_OPTIONS } from '@lsw-abpvue/file-management/common';
import { FileDescriptorService } from '@lsw-abpvue/file-management/proxy';
import {
  ConfirmationService,
  ConfirmationStatus,
  HttpErrorHandlerService,
} from '@lsw-abpvue/theme-shared';
import { computed, onScopeDispose, ref } from 'vue';
import { FILE_MANAGEMENT_XSRF_HEADER_NAME } from '../tokens/extensions.token.js';
import { FILE_MANAGEMENT_WORKSPACE } from '../tokens/workspace.token.js';
import { formatFileSize, uncertainWrite } from './files.js';

export interface FileUploadEntry {
  id: number;
  file: File;
  name: string;
  status: 'pending' | 'uploading' | 'complete' | 'error' | 'unknown';
  error?: string | undefined;
}

export function useUploadQueue() {
  const workspace = inject(FILE_MANAGEMENT_WORKSPACE);
  const files = inject(FileDescriptorService);
  const options = inject(FILE_UPLOAD_OPTIONS);
  const localization = inject(LocalizationService);
  const confirmation = inject(ConfirmationService);
  const errors = inject(HttpErrorHandlerService);
  const cookies = inject(CookieService);
  const headerName =
    inject(FILE_MANAGEMENT_XSRF_HEADER_NAME, { optional: true }) ?? 'RequestVerificationToken';
  const directoryId = workspace.folderId.value;
  const directory = workspace.current.value ?? null;
  const directoryName = directory?.name ?? localization.t('FileManagement::Root');
  const lifetime = new AbortController();
  const signal = AbortSignal.any([lifetime.signal, workspace.signal()]);
  let upload: AbortController | undefined;
  let nextId = 0;
  const entries = ref<FileUploadEntry[]>([]);
  const active = ref(false);
  const checking = ref(false);
  const paused = ref(false);
  const notice = ref('');
  const complete = computed(() => entries.value.filter(item => item.status === 'complete').length);
  const hasUnknown = computed(() => entries.value.some(item => item.status === 'unknown'));
  const totalSize = computed(() => entries.value.reduce((sum, item) => sum + item.file.size, 0));

  function validation(entry: FileUploadEntry): string | undefined {
    if (!entry.name.trim()) return localization.t('FileManagement::NotValidName', entry.name);
    if (options.maxFileSize && entry.file.size > options.maxFileSize)
      return localization.t('FileManagement::FileTooBig', formatFileSize(options.maxFileSize));
    if (
      options.allowedFileTypes?.length &&
      !options.allowedFileTypes.some(type => {
        if (type === '*/*') return true;
        if (type.startsWith('.')) return entry.name.toLowerCase().endsWith(type.toLowerCase());
        return type.endsWith('/*')
          ? entry.file.type.startsWith(type.slice(0, -1))
          : entry.file.type === type;
      })
    )
      return localization.t(
        'AbpValidation::ThisFieldOnlyAcceptsFilesWithTheFollowingExtensions:{0}',
        options.allowedFileTypes.join(', '),
      );
    return undefined;
  }

  function add(selected: readonly File[]): void {
    if (active.value || signal.aborted) return;
    const max = options.maxNumberOfFiles;
    if (max && entries.value.length + selected.length > max) {
      notice.value = localization.t(
        'AbpValidation::The field {0} must be between {1} and {2}.',
        localization.t('FileManagement::UploadFiles'),
        '1',
        String(max),
      );
      return;
    }
    notice.value = '';
    entries.value.push(
      ...selected.map(file => ({
        id: nextId++,
        file,
        name: file.name,
        status: 'pending' as const,
      })),
    );
    if (options.autoProceed) void start();
  }

  async function start(): Promise<void> {
    if (active.value || signal.aborted || !workspace.canCreate(true, directory) || hasUnknown.value)
      return;
    const pending = entries.value.filter(item => item.status !== 'complete');
    if (!pending.length) return;
    notice.value = '';
    let invalid = false;
    for (const entry of pending) {
      entry.error = validation(entry);
      if (pending.some(other => other.id !== entry.id && other.name === entry.name))
        entry.error = localization.t('FileManagement::AlreadyExist', entry.name);
      entry.status = entry.error ? 'error' : 'pending';
      invalid ||= Boolean(entry.error);
    }
    if (invalid) return;
    active.value = true;
    checking.value = true;
    paused.value = false;
    try {
      const checks = await files.getPreInfo(
        pending.map(item => ({ directoryId, fileName: item.name, size: item.file.size })),
        { signal },
      );
      if (signal.aborted) return;
      for (const entry of pending) {
        const check = checks.find(item => item.fileName === entry.name);
        if (!check?.hasValidName) {
          entry.status = 'error';
          entry.error = localization.t('FileManagement::NotValidName', entry.name);
          invalid = true;
        }
      }
      if (invalid) return;
      const existing = checks.filter(item => item.doesExist).map(item => item.fileName ?? '');
      if (
        existing.length &&
        (await confirmation.warn(
          'FileManagement::FilesWillBeOverrided',
          'FileManagement::AreYouSure',
          { messageLocalizationParams: [existing.join(', ')] },
        )) !== ConfirmationStatus.confirm
      )
        return;
      if (signal.aborted || paused.value) return;
      checking.value = false;
      for (const entry of pending) {
        if (signal.aborted || paused.value || !workspace.canCreate(true, directory)) break;
        upload = new AbortController();
        const own = AbortSignal.any([signal, upload.signal]);
        entry.status = 'uploading';
        const body = new FormData();
        body.set('Name', entry.name);
        body.set('File', entry.file, entry.name);
        body.set('OverrideExisting', String(existing.includes(entry.name)));
        const token = cookies.get('XSRF-TOKEN');
        try {
          await files.create(directoryId, body, {
            signal: own,
            skipHandleError: true,
            headers: token ? { [headerName]: token } : undefined,
          });
          if (signal.aborted) return;
          entry.status = 'complete';
          entry.error = undefined;
        } catch (error) {
          if (signal.aborted) return;
          entry.status = uncertainWrite(error) || own.aborted ? 'unknown' : 'error';
          entry.error =
            error instanceof AbpHttpError
              ? error.error?.message || localization.t('FileManagement::UploadFailed')
              : localization.t('FileManagement::UploadFailed');
          if (!own.aborted) if (error instanceof AbpHttpError) errors.handle(error);
          if (entry.status === 'unknown') break;
        }
      }
    } catch {
      // The request layer reports pre-check failures; keep the queue available for retry.
      if (!signal.aborted) notice.value = localization.t('FileManagement::UploadFailed');
    } finally {
      if (!signal.aborted) {
        active.value = false;
        checking.value = false;
        void workspace.changed();
      }
    }
  }

  function pause(): void {
    paused.value = true;
  }
  function cancel(): void {
    paused.value = true;
    upload?.abort();
  }
  function remove(id: number): void {
    if (!active.value) entries.value = entries.value.filter(entry => entry.id !== id);
  }
  async function review(): Promise<void> {
    if (active.value) return;
    checking.value = true;
    try {
      const result = await files.getList(directoryId, { signal });
      if (signal.aborted) return;
      for (const entry of entries.value.filter(item => item.status === 'unknown')) {
        const found = result.items.some(item => item.name === entry.name);
        entry.status = 'error';
        entry.error = localization.t(
          found ? 'FileManagement::AlreadyExist' : 'FileManagement::UploadFailed',
          entry.name,
        );
      }
    } catch {
      // Keep the unknown outcome locked until a server read succeeds.
      if (!signal.aborted) notice.value = localization.t('FileManagement::UploadFailed');
    } finally {
      if (!signal.aborted) checking.value = false;
    }
  }
  onScopeDispose(() => {
    lifetime.abort();
    upload?.abort();
  });
  return {
    options,
    entries,
    active,
    checking,
    paused,
    notice,
    complete,
    totalSize,
    hasUnknown,
    directoryName,
    add,
    start,
    pause,
    cancel,
    remove,
    review,
  };
}
