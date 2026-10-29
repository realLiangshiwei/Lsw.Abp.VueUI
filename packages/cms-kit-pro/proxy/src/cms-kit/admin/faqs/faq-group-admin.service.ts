import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  CreateFaqGroupDto,
  FaqGroupDto,
  FaqGroupListFilterDto,
  FaqGroupWithSectionCountDto,
  UpdateFaqGroupDto,
} from './models.js';

export const FaqGroupAdminService = defineService('FaqGroupAdminService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    create: (input: CreateFaqGroupDto, config?: RestConfig): Promise<FaqGroupDto> =>
      rest.request<CreateFaqGroupDto, FaqGroupDto>(
        { method: 'POST', url: '/api/cms-kit-admin/faq-group', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        { method: 'DELETE', url: `/api/cms-kit-admin/faq-group/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<FaqGroupDto> =>
      rest.request<never, FaqGroupDto>(
        { method: 'GET', url: `/api/cms-kit-admin/faq-group/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getAll: (config?: RestConfig): Promise<FaqGroupWithSectionCountDto[]> =>
      rest.request<never, FaqGroupWithSectionCountDto[]>(
        { method: 'GET', url: '/api/cms-kit-admin/faq-group/all' },
        { apiName, ...config },
      ),

    getList: (
      input: FaqGroupListFilterDto,
      config?: RestConfig,
    ): Promise<PagedResultDto<FaqGroupWithSectionCountDto>> =>
      rest.request<never, PagedResultDto<FaqGroupWithSectionCountDto>>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/faq-group',
          params: {
            filter: input.filter,
            name: input.name,
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    update: (id: string, input: UpdateFaqGroupDto, config?: RestConfig): Promise<FaqGroupDto> =>
      rest.request<UpdateFaqGroupDto, FaqGroupDto>(
        {
          method: 'PUT',
          url: `/api/cms-kit-admin/faq-group/${encodeURIComponent(String(id))}`,
          body: input,
        },
        { apiName, ...config },
      ),
  };
});
export type FaqGroupAdminService = ServiceOf<typeof FaqGroupAdminService>;
