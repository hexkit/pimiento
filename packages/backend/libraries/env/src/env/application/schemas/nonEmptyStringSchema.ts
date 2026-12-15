import { z } from 'zod';

const NON_EMPTY_STRING_ERROR: string = 'expected a non-empty value';

export const nonEmptyStringSchema: z.ZodType<string, string> = z
  .string({ error: NON_EMPTY_STRING_ERROR })
  .trim()
  .min(1, { error: NON_EMPTY_STRING_ERROR });
