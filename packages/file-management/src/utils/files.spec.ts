import { describe, expect, it } from 'vitest';
import { encodeShareToken, fileIcon, formatFileSize } from './files.js';

describe('file display and share URLs', () => {
  it('does not encode an already escaped backend share token twice', () => {
    expect(encodeShareToken('protected%2Btoken%2Fvalue%3D')).toBe('protected%2Btoken%2Fvalue%3D');
    expect(encodeShareToken('protected+token/value=')).toBe('protected%2Btoken%2Fvalue%3D');
    expect(encodeShareToken('%incomplete')).toBe('%25incomplete');
  });
  it.each([
    [0, '0 B'],
    [-1, '0 B'],
    [Number.NaN, '0 B'],
    [1024, '1 KB'],
    [1536, '1.5 KB'],
    [1024 ** 4, '1 TB'],
  ])('formats %s bytes as %s', (size, label) => expect(formatFileSize(size)).toBe(label));
  it('uses local file type icons rather than backend HTML', () => {
    expect(fileIcon({ name: 'folder', isDirectory: true })).toContain('folder');
    for (const [extension, icon] of [
      ['png', 'image'],
      ['pdf', 'pdf'],
      ['zip', 'zip'],
      ['mp4', 'play'],
      ['mp3', 'music'],
      ['csv', 'spreadsheet'],
      ['ts', 'code'],
      ['txt', 'text'],
    ])
      expect(fileIcon({ name: `file.${extension}`, isDirectory: false })).toContain(icon);
  });
});
