import type { ExtensibleEntityDto, PagedResultRequestDto } from '@lsw-abpvue/core';
import type { PreferenceDetailsDto } from '../../public/newsletters/models.js';

export interface DownloadTokenResultDto {
  token?: string | undefined;
}

export interface GetImportInvalidNewslettersFileInput {
  token: string;
}

export interface GetImportNewslettersSampleFileInput {
  token: string;
}

export interface GetNewsletterRecordsCsvRequestInput {
  preference?: string | undefined;
  source?: string | undefined;
  emailAddress?: string | undefined;
  token?: string | undefined;
}

export interface GetNewsletterRecordsRequestInput extends PagedResultRequestDto {
  preference?: string | undefined;
  source?: string | undefined;
  emailAddress?: string | undefined;
}

export interface ImportNewslettersFromFileOutput {
  allCount: number;
  succeededCount: number;
  failedCount: number;
  invalidNewslettersDownloadToken?: string | undefined;
  isAllSucceeded: boolean;
}

export interface NewsletterPreferenceDto {
  preference?: string | undefined;
  source?: string | undefined;
  sourceUrl?: string | undefined;
}

export interface NewsletterRecordCsvDto {
  emailAddress?: string | undefined;
  securityCode?: string | undefined;
  preference?: string | undefined;
}

export interface NewsletterRecordDto extends ExtensibleEntityDto<string> {
  emailAddress?: string | undefined;
  creationTime: string;
  preferences?: string[] | undefined;
}

export interface NewsletterRecordWithDetailsDto extends ExtensibleEntityDto<string> {
  emailAddress?: string | undefined;
  preferences?: NewsletterPreferenceDto[] | undefined;
  creationTime: string;
}

export interface UpdatePreferenceInput {
  emailAddress: string;
  preferenceDetails: PreferenceDetailsDto[];
  source: string;
  sourceUrl: string;
}
