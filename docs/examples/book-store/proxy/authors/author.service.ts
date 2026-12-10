import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type {
  PagedAndSortedResultRequestDto,
  PagedResultDto,
  RestConfig,
  ServiceOf,
} from '@lsw-abpvue/core';
import type { DownloadTokenResultDto } from '../shared/models.js';
import type { AuthorDto, AuthorExcelDownloadDto, CreateUpdateAuthorDto } from './models.js';

export const AuthorService = defineService('AuthorService', () => {
  const rest = inject(RestService);
  const apiName = 'Default';

  return {
    apiName,

    create: (input: CreateUpdateAuthorDto, config?: RestConfig): Promise<AuthorDto> =>
      rest.request<CreateUpdateAuthorDto, AuthorDto>(
        { method: 'POST', url: '/api/app/author', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        { method: 'DELETE', url: `/api/app/author/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<AuthorDto> =>
      rest.request<never, AuthorDto>(
        { method: 'GET', url: `/api/app/author/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getDownloadToken: (config?: RestConfig): Promise<DownloadTokenResultDto> =>
      rest.request<never, DownloadTokenResultDto>(
        { method: 'GET', url: '/api/app/author/download-token' },
        { apiName, ...config },
      ),

    getList: (
      input: PagedAndSortedResultRequestDto,
      config?: RestConfig,
    ): Promise<PagedResultDto<AuthorDto>> =>
      rest.request<never, PagedResultDto<AuthorDto>>(
        {
          method: 'GET',
          url: '/api/app/author',
          params: {
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    getListAsExcelFile: (input: AuthorExcelDownloadDto, config?: RestConfig): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: '/api/app/author/as-excel-file',
          params: { downloadToken: input.downloadToken, sorting: input.sorting },
        },
        { apiName, ...config },
      ),

    update: (id: string, input: CreateUpdateAuthorDto, config?: RestConfig): Promise<AuthorDto> =>
      rest.request<CreateUpdateAuthorDto, AuthorDto>(
        { method: 'PUT', url: `/api/app/author/${encodeURIComponent(String(id))}`, body: input },
        { apiName, ...config },
      ),
  };
});
export type AuthorService = ServiceOf<typeof AuthorService>;
