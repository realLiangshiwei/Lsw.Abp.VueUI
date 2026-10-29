import { describe, expect, it } from 'vitest';
import { dateRangeValid, pollBody, pollDateInput } from './serialization.js';
import { CmsKitProDownloadError, requireDownloadToken } from './downloads.js';

describe('CMS request serialization', () => {
  it('preserves wall-clock poll dates when the backend does not use UTC', () => {
    const body = pollBody({ startDate: '2026-10-29T14:30:00' }, [], false);
    expect(body.startDate).toBe('2026-10-29T14:30:00');
  });
  it('keeps explicit false values and nullable dates without leaking audit fields', () => {
    const body = pollBody(
      {
        question: ' Question ',
        code: ' code ',
        name: 'Editorial',
        allowMultipleVote: false,
        showVoteCount: false,
        showHoursLeft: true,
        startDate: '2026-01-01T08:00:00+08:00',
        endDate: '',
        creationTime: 'readonly',
        extraProperties: { custom: false },
      },
      [{ id: 'option', text: ' Text ', order: 9 }],
      false,
      true,
    );
    expect(body).toMatchObject({
      question: 'Question',
      code: 'code',
      allowMultipleVote: false,
      showVoteCount: false,
      startDate: '2026-01-01T00:00:00.000Z',
      endDate: null,
      resultShowingEndDate: null,
      extraProperties: { custom: false },
      pollOptions: [{ id: 'option', text: 'Text', order: 0 }],
    });
    expect(body).not.toHaveProperty('creationTime');
  });
  it('round-trips UTC dates through the local editor without moving the instant', () => {
    const startDate = '2026-10-29T06:30:00.000Z';
    const input = pollDateInput(startDate, true);
    expect(input).not.toMatch(/Z$/);
    expect(pollBody({ startDate: input }, [], true, true).startDate).toBe(startDate);
  });
  it.each([
    [{ startDate: '2026-01-01T00:00:00Z' }, true],
    [{ startDate: '2026-01-01', endDate: '2026-01-01' }, true],
    [{ startDate: '2026-01-01', endDate: '2025-12-31' }, false],
    [{ startDate: '2026-01-01', resultShowingEndDate: 'invalid' }, false],
    [{ startDate: '' }, false],
  ])('validates optional date boundaries %j', (values, expected) => {
    expect(dateRangeValid(values)).toBe(expected);
  });
  it('rejects empty download tokens before a file request can be built', () => {
    expect(requireDownloadToken({ token: 'token&value' })).toBe('token&value');
    expect(() => requireDownloadToken({})).toThrow(CmsKitProDownloadError);
  });
});
