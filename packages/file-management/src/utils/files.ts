import { AbpHttpError } from '@lsw-abpvue/core';
import type { DirectoryContentDto } from '@lsw-abpvue/file-management/proxy';

export function formatFileSize(size: number): string {
  if (!Number.isFinite(size) || size <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const index = Math.min(Math.floor(Math.log2(size) / 10), units.length - 1);
  return `${Number((size / 1024 ** index).toFixed(1))} ${units[index]}`;
}

export function fileIcon(record: Pick<DirectoryContentDto, 'name' | 'isDirectory'>): string {
  if (record.isDirectory) return 'bi bi-folder2 abp-file-folder';
  const ext = record.name?.split('.').pop()?.toLowerCase() ?? '';
  if (/^(png|jpe?g|gif|webp|svg|avif|heic)$/.test(ext)) return 'bi bi-file-earmark-image';
  if (/^(pdf)$/.test(ext)) return 'bi bi-file-earmark-pdf';
  if (/^(zip|rar|gz|7z|tar)$/.test(ext)) return 'bi bi-file-earmark-zip';
  if (/^(mp4|mov|webm|mkv)$/.test(ext)) return 'bi bi-file-earmark-play';
  if (/^(mp3|wav|ogg|flac)$/.test(ext)) return 'bi bi-file-earmark-music';
  if (/^(xlsx?|csv|ods)$/.test(ext)) return 'bi bi-file-earmark-spreadsheet';
  if (/^(js|ts|json|html|css|cs|py|xml)$/.test(ext)) return 'bi bi-file-earmark-code';
  return 'bi bi-file-earmark-text';
}

export function uncertainWrite(error: unknown): boolean {
  return (
    !(error instanceof AbpHttpError) ||
    error.status < 400 ||
    error.status >= 500 ||
    error.status === 408
  );
}

export function encodeShareToken(token: string): string {
  // ABP 10.7 URL-encodes the token in descriptor DTOs before returning it.
  try {
    return encodeURIComponent(decodeURIComponent(token));
  } catch {
    return encodeURIComponent(token);
  }
}
