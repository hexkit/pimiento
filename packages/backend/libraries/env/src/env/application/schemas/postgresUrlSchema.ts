import { z } from 'zod';

const POSTGRES_URL_ERROR: string = 'expected a postgres or postgresql URL';
const POSTGRES_PROTOCOLS: ReadonlySet<string> = new Set([
  'postgres:',
  'postgresql:',
]);
const EMPTY_HOST_AFTER_USER_INFO: string = '@/';
const PLACEHOLDER_HOST_AFTER_USER_INFO: string = '@placeholder/';

function parseConnectionUrl(value: string): URL | null {
  return (
    URL.parse(value) ??
    URL.parse(
      value.replace(
        EMPTY_HOST_AFTER_USER_INFO,
        PLACEHOLDER_HOST_AFTER_USER_INFO,
      ),
    )
  );
}

function isPostgresUrl(value: string): boolean {
  const url: URL | null = parseConnectionUrl(value);

  return url !== null && POSTGRES_PROTOCOLS.has(url.protocol);
}

export const postgresUrlSchema: z.ZodType<string, string> = z
  .string({ error: POSTGRES_URL_ERROR })
  .refine(isPostgresUrl, { error: POSTGRES_URL_ERROR });
