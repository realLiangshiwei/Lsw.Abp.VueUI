import { defineService, inject, RestService, type ServiceOf } from '@lsw-abpvue/core';

export const ReportService = defineService('ReportService', () => {
  const rest = inject(RestService);

  return {
    get: (year: number, signal: AbortSignal) =>
      rest.request<never, { total: number }>(
        { method: 'GET', url: '/api/app/report', params: { year } },
        { signal },
      ),
  };
});

export type ReportService = ServiceOf<typeof ReportService>;
