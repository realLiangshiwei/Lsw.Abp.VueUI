import type { CreationAuditedEntityDto, PagedAndSortedResultRequestDto } from '@lsw-abpvue/core';

export interface CreateShortenedUrlDto {
  source: string;
  target: string;
  isRegex?: boolean | undefined;
}

export interface GetShortenedUrlListInput extends PagedAndSortedResultRequestDto {
  shortenedUrlFilter?: string | undefined;
}

export interface ShortenedUrlDto extends CreationAuditedEntityDto<string> {
  source?: string | undefined;
  target?: string | undefined;
  isRegex: boolean;
}

export interface UpdateShortenedUrlDto {
  target: string;
}
