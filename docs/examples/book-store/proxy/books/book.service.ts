import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type {
  PagedAndSortedResultRequestDto,
  PagedResultDto,
  RestConfig,
  ServiceOf,
} from '@lsw-abpvue/core';
import type { DownloadTokenResultDto } from '../shared/models.js';
import type { BookDto, BookExcelDownloadDto, CreateUpdateBookDto } from './models.js';

export const BookService = defineService('BookService', () => {
  const rest = inject(RestService);
  const apiName = 'Default';

  return {
    apiName,

    create: (input: CreateUpdateBookDto, config?: RestConfig): Promise<BookDto> =>
      rest.request<CreateUpdateBookDto, BookDto>(
        { method: 'POST', url: '/api/app/book', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        { method: 'DELETE', url: `/api/app/book/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<BookDto> =>
      rest.request<never, BookDto>(
        { method: 'GET', url: `/api/app/book/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getDownloadToken: (config?: RestConfig): Promise<DownloadTokenResultDto> =>
      rest.request<never, DownloadTokenResultDto>(
        { method: 'GET', url: '/api/app/book/download-token' },
        { apiName, ...config },
      ),

    getList: (
      input: PagedAndSortedResultRequestDto,
      config?: RestConfig,
    ): Promise<PagedResultDto<BookDto>> =>
      rest.request<never, PagedResultDto<BookDto>>(
        {
          method: 'GET',
          url: '/api/app/book',
          params: {
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    getListAsExcelFile: (input: BookExcelDownloadDto, config?: RestConfig): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: '/api/app/book/as-excel-file',
          params: { downloadToken: input.downloadToken, sorting: input.sorting },
        },
        { apiName, ...config },
      ),

    update: (id: string, input: CreateUpdateBookDto, config?: RestConfig): Promise<BookDto> =>
      rest.request<CreateUpdateBookDto, BookDto>(
        { method: 'PUT', url: `/api/app/book/${encodeURIComponent(String(id))}`, body: input },
        { apiName, ...config },
      ),
  };
});
export type BookService = ServiceOf<typeof BookService>;
