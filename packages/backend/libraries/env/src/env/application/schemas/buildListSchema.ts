import { z } from 'zod';

const ENTRY_SEPARATOR: string = ',';
const NO_ENTRIES: string = '';

function splitEntries(value: string): string[] {
  return value
    .split(ENTRY_SEPARATOR)
    .map((entry: string): string => entry.trim())
    .filter((entry: string): boolean => entry !== '');
}

export function buildListSchema<TEntry>(
  entrySchema: z.ZodType<TEntry, string>,
): z.ZodType<TEntry[], string | undefined> {
  return z
    .string({ error: 'expected a comma-separated list' })
    .default(NO_ENTRIES)
    .transform(splitEntries)
    .pipe(z.array(entrySchema));
}
