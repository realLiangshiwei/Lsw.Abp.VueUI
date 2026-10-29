import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  CreateFaqQuestionDto,
  FaqQuestionDto,
  FaqQuestionListFilterDto,
  UpdateFaqQuestionDto,
} from './models.js';

export const FaqQuestionAdminService = defineService('FaqQuestionAdminService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    create: (input: CreateFaqQuestionDto, config?: RestConfig): Promise<FaqQuestionDto> =>
      rest.request<CreateFaqQuestionDto, FaqQuestionDto>(
        { method: 'POST', url: '/api/cms-kit-admin/faq-question', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        { method: 'DELETE', url: '/api/cms-kit-admin/faq-question', params: { id } },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<FaqQuestionDto> =>
      rest.request<never, FaqQuestionDto>(
        { method: 'GET', url: `/api/cms-kit-admin/faq-question/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getList: (
      input: FaqQuestionListFilterDto,
      config?: RestConfig,
    ): Promise<PagedResultDto<FaqQuestionDto>> =>
      rest.request<never, PagedResultDto<FaqQuestionDto>>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/faq-question',
          params: {
            sectionId: input.sectionId,
            filter: input.filter,
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    getMaxOrder: (sectionId: string, config?: RestConfig): Promise<number> =>
      rest.request<never, number>(
        {
          method: 'GET',
          url: `/api/cms-kit-admin/faq-question/max-order/${encodeURIComponent(String(sectionId))}`,
        },
        { apiName, ...config },
      ),

    moveDown: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'PUT',
          url: `/api/cms-kit-admin/faq-question/moveDown/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    moveUp: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        {
          method: 'PUT',
          url: `/api/cms-kit-admin/faq-question/moveUp/${encodeURIComponent(String(id))}`,
        },
        { apiName, ...config },
      ),

    update: (
      id: string,
      input: UpdateFaqQuestionDto,
      config?: RestConfig,
    ): Promise<FaqQuestionDto> =>
      rest.request<UpdateFaqQuestionDto, FaqQuestionDto>(
        { method: 'PUT', url: '/api/cms-kit-admin/faq-question', params: { id }, body: input },
        { apiName, ...config },
      ),
  };
});
export type FaqQuestionAdminService = ServiceOf<typeof FaqQuestionAdminService>;
