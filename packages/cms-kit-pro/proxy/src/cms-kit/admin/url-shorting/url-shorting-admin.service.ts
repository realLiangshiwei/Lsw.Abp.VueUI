import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  CreateShortenedUrlDto,
  GetShortenedUrlListInput,
  ShortenedUrlDto,
  UpdateShortenedUrlDto,
} from './models.js';

export const UrlShortingAdminService = defineService('UrlShortingAdminService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    create: (input: CreateShortenedUrlDto, config?: RestConfig): Promise<ShortenedUrlDto> =>
      rest.request<CreateShortenedUrlDto, ShortenedUrlDto>(
        { method: 'POST', url: '/api/cms-kit-admin/url-shorting', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'DELETE',
          url: `/api/cms-kit-admin/url-shorting/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<ShortenedUrlDto> =>
      rest.request<never, ShortenedUrlDto>(
        { method: 'GET', url: `/api/cms-kit-admin/url-shorting/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getList: (
      input: GetShortenedUrlListInput,
      config?: RestConfig,
    ): Promise<PagedResultDto<ShortenedUrlDto>> =>
      rest.request<never, PagedResultDto<ShortenedUrlDto>>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/url-shorting',
          params: {
            shortenedUrlFilter: input.shortenedUrlFilter,
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    update: (
      id: string,
      input: UpdateShortenedUrlDto,
      config?: RestConfig,
    ): Promise<ShortenedUrlDto> =>
      rest.request<UpdateShortenedUrlDto, ShortenedUrlDto>(
        {
          method: 'PUT',
          url: `/api/cms-kit-admin/url-shorting/${encodeURIComponent(String(id))}`,
          body: input,
        },
        { apiName, ...config },
      ),
  };
});
export type UrlShortingAdminService = ServiceOf<typeof UrlShortingAdminService>;
