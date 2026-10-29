import { defineService, inject, RestService } from '@lsw-abpvue/core';
import type { PagedResultDto, RestConfig, ServiceOf } from '@lsw-abpvue/core';
import type { NewsletterPreferenceDetailsDto } from '../../public/newsletters/models.js';
import type {
  DownloadTokenResultDto,
  GetImportInvalidNewslettersFileInput,
  GetImportNewslettersSampleFileInput,
  GetNewsletterRecordsCsvRequestInput,
  GetNewsletterRecordsRequestInput,
  ImportNewslettersFromFileOutput,
  NewsletterRecordCsvDto,
  NewsletterRecordDto,
  NewsletterRecordWithDetailsDto,
  UpdatePreferenceInput,
} from './models.js';

export const NewsletterRecordAdminService = defineService('NewsletterRecordAdminService', () => {
  const rest = inject(RestService);
  const apiName = 'CmsKitAdmin';

  return {
    apiName,

    get: (id: string, config?: RestConfig): Promise<NewsletterRecordWithDetailsDto> =>
      rest.request<never, NewsletterRecordWithDetailsDto>(
        { method: 'GET', url: `/api/cms-kit-admin/newsletter/${encodeURIComponent(String(id))}` },
        { apiName, ...config },
      ),

    getCsvResponses: (
      input: GetNewsletterRecordsCsvRequestInput,
      config?: RestConfig,
    ): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: '/api/cms-kit-admin/newsletter/export-csv',
          params: {
            preference: input.preference,
            source: input.source,
            emailAddress: input.emailAddress,
            token: input.token,
          },
        },
        { apiName, ...config },
      ),

    getDownloadToken: (config?: RestConfig): Promise<DownloadTokenResultDto> =>
      rest.request<never, DownloadTokenResultDto>(
        { method: 'GET', url: '/api/cms-kit-admin/newsletter/download-token' },
        { apiName, ...config },
      ),

    getImportInvalidNewslettersFile: (
      input: GetImportInvalidNewslettersFileInput,
      config?: RestConfig,
    ): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: '/api/cms-kit-admin/newsletter/download-import-invalid-newsletters-file',
          params: { token: input.token },
        },
        { apiName, ...config },
      ),

    getImportNewslettersSampleFile: (
      input: GetImportNewslettersSampleFileInput,
      config?: RestConfig,
    ): Promise<Blob> =>
      rest.request<never, Blob>(
        {
          method: 'GET',
          responseType: 'blob',
          url: '/api/cms-kit-admin/newsletter/import-newsletters-sample-file',
          params: { token: input.token },
        },
        { apiName, ...config },
      ),

    getList: (
      input: GetNewsletterRecordsRequestInput,
      config?: RestConfig,
    ): Promise<PagedResultDto<NewsletterRecordDto>> =>
      rest.request<never, PagedResultDto<NewsletterRecordDto>>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/newsletter',
          params: {
            preference: input.preference,
            source: input.source,
            emailAddress: input.emailAddress,
            skipCount: input.skipCount,
            maxResultCount: input.maxResultCount,
          },
        },
        { apiName, ...config },
      ),

    getNewsletterPreferences: (config?: RestConfig): Promise<string[]> =>
      rest.request<never, string[]>(
        { method: 'GET', url: '/api/cms-kit-admin/newsletter/preferences' },
        { apiName, ...config },
      ),

    getNewsletterPreferencesByEmailAddress: (
      emailAddress: string,
      config?: RestConfig,
    ): Promise<NewsletterPreferenceDetailsDto[]> =>
      rest.request<never, NewsletterPreferenceDetailsDto[]>(
        {
          method: 'GET',
          url: `/api/cms-kit-admin/newsletter/preferences/${encodeURIComponent(String(emailAddress))}`,
        },
        { apiName, ...config },
      ),

    getNewsletterRecordsCsvDetail: (
      input: GetNewsletterRecordsCsvRequestInput,
      config?: RestConfig,
    ): Promise<NewsletterRecordCsvDto[]> =>
      rest.request<never, NewsletterRecordCsvDto[]>(
        {
          method: 'GET',
          url: '/api/cms-kit-admin/newsletter/csv-detail',
          params: {
            preference: input.preference,
            source: input.source,
            emailAddress: input.emailAddress,
            token: input.token,
          },
        },
        { apiName, ...config },
      ),

    importNewslettersFromFile: (
      input: FormData,
      config?: RestConfig,
    ): Promise<ImportNewslettersFromFileOutput> =>
      rest.request<FormData, ImportNewslettersFromFileOutput>(
        {
          method: 'POST',
          url: '/api/cms-kit-admin/newsletter/import-newsletters-from-file',
          body: input,
        },
        { apiName, ...config },
      ),

    updatePreferences: (input: UpdatePreferenceInput, config?: RestConfig): Promise<void> =>
      rest.request<UpdatePreferenceInput, void>(
        { method: 'PUT', url: '/api/cms-kit-admin/newsletter/preferences', body: input },
        { apiName, ...config },
      ),
  };
});
export type NewsletterRecordAdminService = ServiceOf<typeof NewsletterRecordAdminService>;
