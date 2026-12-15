import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { postgresUrlSchema } from './postgresUrlSchema.js';

describe('the postgres URL schema', () => {
  describe('.safeParse', () => {
    describe.each<[string, string]>([
      ['a postgres URL', 'postgres://localhost:5432/pimiento'],
      [
        'a postgresql URL',
        'postgresql://pimiento:pimiento@localhost:5432/pimiento',
      ],
      [
        'a URL with user information and an empty host',
        'postgres://pimiento:pimiento@/pimiento',
      ],
      [
        'a URL with user information and a socket directory host parameter',
        'postgresql://pimiento@/pimiento?host=/var/run/postgresql',
      ],
      [
        'a URL with an empty authority and a socket directory host parameter',
        'postgresql:///pimiento?host=/var/run/postgresql',
      ],
    ])('having %s', (_: string, valueFixture: string) => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<string>;

        beforeAll(() => {
          result = postgresUrlSchema.safeParse(valueFixture);
        });

        it('should return the URL', () => {
          expect(result).toStrictEqual({ data: valueFixture, success: true });
        });
      });
    });

    describe.each<[string, unknown]>([
      ['an http URL', 'http://localhost:5432/pimiento'],
      [
        'a MySQL URL with user information and an empty host',
        'mysql://pimiento@/pimiento',
      ],
      ['a value that is not a URL', 'pimiento'],
      ['no value', undefined],
    ])('having %s', (_: string, valueFixture: unknown) => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<string>;

        beforeAll(() => {
          result = postgresUrlSchema.safeParse(valueFixture);
        });

        it('should fail expecting a postgres URL', () => {
          expect(
            result.error?.issues.map(
              (issue: z.core.$ZodIssue): string => issue.message,
            ),
          ).toStrictEqual(['expected a postgres or postgresql URL']);
        });
      });
    });
  });
});
