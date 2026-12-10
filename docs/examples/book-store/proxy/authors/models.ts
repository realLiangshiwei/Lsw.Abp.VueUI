import type { FullAuditedEntityDto } from '@lsw-abpvue/core';

export interface AuthorDto extends FullAuditedEntityDto<string> {
  name?: string | undefined;
  birthDate: string;
  shortBio?: string | null | undefined;
}

export interface AuthorExcelDownloadDto {
  downloadToken?: string | undefined;
  sorting?: string | null | undefined;
}

export interface CreateUpdateAuthorDto {
  name: string;
  birthDate: string;
  shortBio?: string | null | undefined;
}
