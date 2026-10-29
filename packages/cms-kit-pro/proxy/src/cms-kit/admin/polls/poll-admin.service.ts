import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { ListResultDto, PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type {
  CreatePollDto,
  GetPollListInput,
  GetResultDto,
  PollDto,
  PollWidgetDto,
  PollWithDetailsDto,
  UpdatePollDto,
} from './models.js';

export const PollAdminService = defineService('PollAdminService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    create: (input: CreatePollDto, config?: RestConfig): Promise<PollWithDetailsDto> =>
      rest.request<CreatePollDto, PollWithDetailsDto>(
        { method: 'POST', url: '/api/cms-kit-admin/poll', body: input },
        { apiName, ...config },
      ),

    delete: (id: string, config?: RestConfig): Promise<void> =>
      rest.request<never, void>(
        { method: 'DELETE', url: `/api/cms-kit-admin/poll/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    get: (id: string, config?: RestConfig): Promise<PollWithDetailsDto> =>
      rest.request<never, PollWithDetailsDto>(
        { method: 'GET', url: `/api/cms-kit-admin/poll/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getList: (input: GetPollListInput, config?: RestConfig): Promise<PagedResultDto<PollDto>> =>
      rest.request<never, PagedResultDto<PollDto>>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/poll',
          params: {
            filter: input.filter,
            sorting: input.sorting,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    getResult: (id: string, config?: RestConfig): Promise<GetResultDto> =>
      rest.request<never, GetResultDto>(
        { method: 'GET', url: '/api/cms-kit-admin/poll/result', params: { id } },
        { apiName, ...config },
      ),

    getWidgets: (config?: RestConfig): Promise<ListResultDto<PollWidgetDto>> =>
      rest.request<never, ListResultDto<PollWidgetDto>>(
        { method: 'GET', url: '/api/cms-kit-admin/poll/widgets' },
        { apiName, ...config },
      ),

    update: (id: string, input: UpdatePollDto, config?: RestConfig): Promise<PollWithDetailsDto> =>
      rest.request<UpdatePollDto, PollWithDetailsDto>(
        {
          method: 'PUT',
          url: `/api/cms-kit-admin/poll/${encodeURIComponent(String(id))}`,
          body: input,
        },
        { apiName, ...config },
      ),
  };
});
export type PollAdminService = ServiceOf<typeof PollAdminService>;
