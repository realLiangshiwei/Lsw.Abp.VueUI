import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { ListResultDto, PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  CreateDirectoryInput,
  DirectoryContentDto,
  DirectoryContentRequestInput,
  DirectoryDescriptorDto,
  DirectoryDescriptorInfoDto,
  MoveDirectoryInput,
  RenameDirectoryInput,
} from './models.js';

export const DirectoryDescriptorService = defineService('DirectoryDescriptorService', () => {
  const rest = inject(RestService);
  const apiName = 'FileManagement';

  return {
    apiName,

    create: (input: CreateDirectoryInput, config?: RestConfig): Promise<DirectoryDescriptorDto> =>
      rest.request<CreateDirectoryInput, DirectoryDescriptorDto>(
        { method: 'POST', url: '/api/file-management/directory-descriptor', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'DELETE',
          url: `/api/file-management/directory-descriptor/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<DirectoryDescriptorDto> =>
      rest.request<never, DirectoryDescriptorDto>(
        {
          method: 'GET',
          url: `/api/file-management/directory-descriptor/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    getContent: (
      input: DirectoryContentRequestInput,
      config?: RestConfig,
    ): Promise<PagedResultDto<DirectoryContentDto>> =>
      rest.request<never, PagedResultDto<DirectoryContentDto>>(
        {
          method: 'GET',
          url: '/api/file-management/directory-descriptor',
          params: {
            filter: input.filter,
            id: input.id,
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    getList: (
      parentId: string | null,
      config?: RestConfig,
    ): Promise<ListResultDto<DirectoryDescriptorInfoDto>> =>
      rest.request<never, ListResultDto<DirectoryDescriptorInfoDto>>(
        {
          method: 'GET',
          url: '/api/file-management/directory-descriptor/sub-directories',
          params: { parentId },
        },
        { apiName, ...config },
      ),

    move: (input: MoveDirectoryInput, config?: RestConfig): Promise<DirectoryDescriptorDto> =>
      rest.request<MoveDirectoryInput, DirectoryDescriptorDto>(
        { method: 'POST', url: '/api/file-management/directory-descriptor/move', body: input },
        { apiName, ...config },
      ),

    rename: (
      id: string,
      input: RenameDirectoryInput,
      config?: RestConfig,
    ): Promise<DirectoryDescriptorDto> =>
      rest.request<RenameDirectoryInput, DirectoryDescriptorDto>(
        {
          method: 'POST',
          url: `/api/file-management/directory-descriptor/${encodeURIComponent(String(id))}`,
          body: input,
        },
        { apiName, ...config },
      ),
  };
});
export type DirectoryDescriptorService = ServiceOf<typeof DirectoryDescriptorService>;
