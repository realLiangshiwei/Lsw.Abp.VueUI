import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { ListResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  DownloadTokenResultDto,
  FileDescriptorDto,
  FileUploadPreInfoDto,
  FileUploadPreInfoRequest,
  MoveFileInput,
  RenameFileInput,
  StorageSizeInfoDto,
} from './models.js';

export const FileDescriptorService = defineService('FileDescriptorService', () => {
  const rest = inject(RestService);
  const apiName = 'FileManagement';

  return {
    apiName,

    create: (
      directoryId: string | null,
      inputWithStream: FormData,
      config?: RestConfig,
    ): Promise<FileDescriptorDto> =>
      rest.request<FormData, FileDescriptorDto>(
        {
          method: 'POST',
          url: '/api/file-management/file-descriptor/upload',
          params: {
            directoryId,
            name: inputWithStream.get('Name') ?? inputWithStream.get('name'),
            overrideExisting:
              inputWithStream.get('OverrideExisting') ?? inputWithStream.get('overrideExisting'),
            extraProperties:
              inputWithStream.get('ExtraProperties') ?? inputWithStream.get('extraProperties'),
          },
          body: inputWithStream,
        },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'DELETE',
          url: `/api/file-management/file-descriptor/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    download: (id: string, token: string, config?: RestConfig): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: `/api/file-management/file-descriptor/download/${encodeURIComponent(String(id))}`,
          params: { token },
        },
        { apiName, ...config },
      ),

    downloadShareFile: (shareToken: string, config?: RestConfig): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: '/api/file-management/file-descriptor/share',
          params: { shareToken },
        },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<FileDescriptorDto> =>
      rest.request<never, FileDescriptorDto>(
        {
          method: 'GET',
          url: `/api/file-management/file-descriptor/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    getContent: (id: string, config?: RestConfig): Promise<string | number[]> =>
      rest.request<never, string | number[]>(
        { method: 'GET', url: '/api/file-management/file-descriptor/content', params: { id } },
        { apiName, ...config },
      ),

    getDownloadToken: (id: string, config?: RestConfig): Promise<DownloadTokenResultDto> =>
      rest.request<never, DownloadTokenResultDto>(
        {
          method: 'GET',
          url: `/api/file-management/file-descriptor/download/${encodeURIComponent(String(id))}/token`,
        },
        { apiName, ...config },
      ),

    getList: (
      directoryId: string | null,
      config?: RestConfig,
    ): Promise<ListResultDto<FileDescriptorDto>> =>
      rest.request<never, ListResultDto<FileDescriptorDto>>(
        { method: 'GET', url: '/api/file-management/file-descriptor', params: { directoryId } },
        { apiName, ...config },
      ),

    getPreInfo: (
      input: readonly FileUploadPreInfoRequest[],
      config?: RestConfig,
    ): Promise<FileUploadPreInfoDto[]> =>
      rest.request<readonly FileUploadPreInfoRequest[], FileUploadPreInfoDto[]>(
        {
          method: 'POST',
          url: '/api/file-management/file-descriptor/pre-upload-info',
          body: input,
        },
        { apiName, ...config },
      ),

    getStorageSizeInfo: (config?: RestConfig): Promise<StorageSizeInfoDto> =>
      rest.request<never, StorageSizeInfoDto>(
        { method: 'GET', url: '/api/file-management/file-descriptor/storage-info' },
        { apiName, ...config },
      ),

    move: (input: MoveFileInput, config?: RestConfig): Promise<FileDescriptorDto> =>
      rest.request<MoveFileInput, FileDescriptorDto>(
        { method: 'POST', url: '/api/file-management/file-descriptor/move', body: input },
        { apiName, ...config },
      ),

    rename: (id: string, input: RenameFileInput, config?: RestConfig): Promise<FileDescriptorDto> =>
      rest.request<RenameFileInput, FileDescriptorDto>(
        {
          method: 'POST',
          url: `/api/file-management/file-descriptor/${encodeURIComponent(String(id))}`,
          body: input,
        },
        { apiName, ...config },
      ),

    shareFile: (id: string, enable: boolean, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'POST',
          url: `/api/file-management/file-descriptor/${encodeURIComponent(String(id))}/share`,
          params: { enable },
        },
        { apiName, ...config },
      ),
  };
});
export type FileDescriptorService = ServiceOf<typeof FileDescriptorService>;
