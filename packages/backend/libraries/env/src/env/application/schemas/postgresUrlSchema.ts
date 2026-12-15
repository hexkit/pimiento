import { z } from 'zod';

const POSTGRES_PROTOCOL_PATTERN: RegExp = /^postgres(?:ql)?$/;

export const postgresUrlSchema: z.ZodType<string, string> = z.url({
  error: 'expected a postgres or postgresql URL',
  protocol: POSTGRES_PROTOCOL_PATTERN,
});
