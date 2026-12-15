import { beforeAll, describe, expect, it } from 'vitest';

import { type z } from 'zod';

import { buildIntegerSchema } from './buildIntegerSchema.js';

const MIN_FIXTURE: number = 1;
const MAX_FIXTURE: number = 10;
const ERROR_MESSAGE: string = 'expected an integer from 1 through 10';

describe(buildIntegerSchema, () => {
  describe('when called', () => {
    let result: z.ZodType<number, string>;

    beforeAll(() => {
      result = buildIntegerSchema(MIN_FIXTURE, MAX_FIXTURE);
    });

    describe.each<[string, string, number]>([
      ['the minimum', '1', 1],
      ['the maximum', '10', 10],
      ['an integer with surrounding spaces', ' 5 ', 5],
    ])(
      'having %s',
      (_: string, valueFixture: string, expectedInteger: number) => {
        describe('when parsing it', () => {
          let parseResult: z.ZodSafeParseResult<number>;

          beforeAll(() => {
            parseResult = result.safeParse(valueFixture);
          });

          it('should return the integer', () => {
            expect(parseResult).toStrictEqual({
              data: expectedInteger,
              success: true,
            });
          });
        });
      },
    );

    describe.each<[string, unknown]>([
      ['a value below the minimum', '0'],
      ['a value above the maximum', '11'],
      ['a fractional value', '5.5'],
      ['a negative value', '-1'],
      ['a value with letters', '5a'],
      ['an empty value', ''],
      ['no value', undefined],
    ])('having %s', (_: string, valueFixture: unknown) => {
      describe('when parsing it', () => {
        let parseResult: z.ZodSafeParseResult<number>;

        beforeAll(() => {
          parseResult = result.safeParse(valueFixture);
        });

        it('should fail with one issue naming the range', () => {
          expect(
            parseResult.error?.issues.map(
              (issue: z.core.$ZodIssue): string => issue.message,
            ),
          ).toStrictEqual([ERROR_MESSAGE]);
        });
      });
    });
  });
});
