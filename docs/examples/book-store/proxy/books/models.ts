import type { AuditedEntityDto } from '@lsw-abpvue/core';
import type { BookType } from './book-type.enum.js';

export interface BookDto extends AuditedEntityDto<string> {
  name?: string | undefined;
  authorId: string;
  authorName?: string | undefined;
  type: BookType;
  publishDate: string;
  price: number;
}

export interface BookExcelDownloadDto {
  downloadToken?: string | undefined;
  sorting?: string | null | undefined;
}

export interface CreateUpdateBookDto {
  name: string;
  authorId: string;
  type: BookType;
  publishDate: string;
  price: number;
}
