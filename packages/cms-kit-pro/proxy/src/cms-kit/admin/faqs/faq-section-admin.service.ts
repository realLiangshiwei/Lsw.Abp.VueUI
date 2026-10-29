import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  CreateFaqSectionDto,
  FaqSectionDto,
  FaqSectionListFilterDto,
  FaqSectionWithQuestionCountDto,
  UpdateFaqSectionDto,
} from './models.js';

export const FaqSectionAdminService = defineService('FaqSectionAdminService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    create: (input: CreateFaqSectionDto, config?: RestConfig): Promise<FaqSectionDto> =>
      rest.request<CreateFaqSectionDto, FaqSectionDto>(
        { method: 'POST', url: '/api/cms-kit-admin/faq-section', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        { method: 'DELETE', url: '/api/cms-kit-admin/faq-section', params: { id } },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<FaqSectionDto> =>
      rest.request<never, FaqSectionDto>(
        { method: 'GET', url: `/api/cms-kit-admin/faq-section/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getList: (
      input: FaqSectionListFilterDto,
      config?: RestConfig,
    ): Promise<PagedResultDto<FaqSectionWithQuestionCountDto>> =>
      rest.request<never, PagedResultDto<FaqSectionWithQuestionCountDto>>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/faq-section',
          params: {
            filter: input.filter,
            groupId: input.groupId,
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    update: (id: string, input: UpdateFaqSectionDto, config?: RestConfig): Promise<FaqSectionDto> =>
      rest.request<UpdateFaqSectionDto, FaqSectionDto>(
        { method: 'PUT', url: '/api/cms-kit-admin/faq-section', params: { id }, body: input },
        { apiName, ...config },
      ),
  };
});
export type FaqSectionAdminService = ServiceOf<typeof FaqSectionAdminService>;
