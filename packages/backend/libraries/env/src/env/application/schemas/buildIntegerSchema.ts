import { z } from 'zod';

const DECIMAL_INTEGER_PATTERN: RegExp = /^\d+$/;

export function buildIntegerSchema(
  min: number,
  max: number,
): z.ZodType<number, string> {
  const error: string = `expected an integer from ${min.toString()} through ${max.toString()}`;

  return z
    .string({ error })
    .trim()
    .regex(DECIMAL_INTEGER_PATTERN, { error })
    .transform(Number)
    .pipe(z.number().min(min, { error }).max(max, { error }));
}
