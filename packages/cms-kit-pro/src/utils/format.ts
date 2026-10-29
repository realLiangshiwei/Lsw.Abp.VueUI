export function formatCmsDate(value: string | undefined, culture?: string): string {
  if (!value) return '';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  return new Intl.DateTimeFormat(culture || undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
