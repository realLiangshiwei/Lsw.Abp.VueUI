import type { CreatePollDto, PollOptionDto, UpdatePollDto } from '@lsw-abpvue/cms-kit-pro/proxy';

export function pollDateInput(value: string, utc: boolean): string {
  if (!utc) return value.replace(/(?:Z|[+-]\d{2}:\d{2})$/, '');
  const date = new Date(/(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}Z`);
  if (!Number.isFinite(date.getTime())) return value;
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, -1);
}

export function pollBody(
  values: Record<string, unknown>,
  options: readonly PollOptionDto[],
  editing: boolean,
  utc = false,
): CreatePollDto | UpdatePollDto {
  const instant = (value: unknown) =>
    typeof value === 'string' && value ? (utc ? new Date(value).toISOString() : value) : null;
  const body: CreatePollDto = {
    question: String(values.question ?? '').trim(),
    code: String(values.code ?? '').trim(),
    name: String(values.name ?? ''),
    widget: String(values.widget ?? ''),
    showVoteCount: Boolean(values.showVoteCount),
    showResultWithoutGivingVote: Boolean(values.showResultWithoutGivingVote),
    showHoursLeft: Boolean(values.showHoursLeft),
    startDate: instant(values.startDate) ?? undefined,
    endDate: instant(values.endDate),
    resultShowingEndDate: instant(values.resultShowingEndDate),
    pollOptions: options.map((option, index) => ({
      ...option,
      text: option.text?.trim(),
      order: index,
    })),
    extraProperties: values.extraProperties as Record<string, unknown> | undefined,
  };
  if (!editing) body.allowMultipleVote = Boolean(values.allowMultipleVote);
  return body;
}
export function dateRangeValid(values: Record<string, unknown>): boolean {
  const start = Date.parse(String(values.startDate ?? ''));
  if (!Number.isFinite(start)) return false;
  return ['endDate', 'resultShowingEndDate'].every(
    key =>
      !values[key] ||
      (Number.isFinite(Date.parse(String(values[key]))) &&
        Date.parse(String(values[key])) >= start),
  );
}
