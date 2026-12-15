import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { nonEmptyStringSchema } from './nonEmptyStringSchema.js';

describe('the non-empty string schema', () => {
  describe('.safeParse', () => {
    describe('having a value with surrounding spaces', () => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<string>;

        beforeAll(() => {
          result = nonEmptyStringSchema.safeParse(' 127.0.0.1 ');
        });

        it('should return the trimmed value', () => {
          expect(result).toStrictEqual({ data: '127.0.0.1', success: true });
        });
      });
    });

    describe.each<[string, unknown]>([
      ['a blank value', ' '],
      ['no value', undefined],
    ])('having %s', (_: string, valueFixture: unknown) => {
      describe('when called', () => {
        let result: z.ZodSafeParseResult<string>;

        beforeAll(() => {
          result = nonEmptyStringSchema.safeParse(valueFixture);
        });

        it('should fail expecting a non-empty value', () => {
          expect(
            result.error?.issues.map(
              (issue: z.core.$ZodIssue): string => issue.message,
            ),
          ).toStrictEqual(['expected a non-empty value']);
        });
      });
    });
  });
});
