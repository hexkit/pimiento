/** The calendar date in UTC, as yyyy-mm-dd. A store has no time zone. */
export function buildUtcDate(date: Date): string {
  return date.toISOString().slice(0, 'yyyy-mm-dd'.length);
}
