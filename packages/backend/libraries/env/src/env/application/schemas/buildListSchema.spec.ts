import { beforeAll, describe, expect, it } from 'vitest';

import { z } from 'zod';

import { buildListSchema } from './buildListSchema.js';

const ENTRY_SCHEMA_FIXTURE: z.ZodType<string, string> = z
  .string()
  .startsWith('https://', { error: 'expected an https URL' });

describe(buildListSchema, () => {
  describe('when called', () => {
    let result: z.ZodType<string[], string | undefined>;

    beforeAll(() => {
      result = buildListSchema(ENTRY_SCHEMA_FIXTURE);
    });

    describe.each<[string, string | undefined, string[]]>([
      [
        'two entries with spaces and an empty entry',
        ' https://a.example.com , ,https://b.example.com',
        ['https://a.example.com', 'https://b.example.com'],
      ],
      ['an empty value', '', []],
      ['no value', undefined, []],
    ])(
      'having %s',
      (
        _: string,
        valueFixture: string | undefined,
        expectedEntries: string[],
      ) => {
        describe('when parsing it', () => {
          let parseResult: z.ZodSafeParseResult<string[]>;

          beforeAll(() => {
            parseResult = result.safeParse(valueFixture);
          });

          it('should return the entries', () => {
            expect(parseResult).toStrictEqual({
              data: expectedEntries,
              success: true,
            });
          });
        });
      },
    );

    describe('having an invalid second entry', () => {
      describe('when parsing it', () => {
        let parseResult: z.ZodSafeParseResult<string[]>;

        beforeAll(() => {
          parseResult = result.safeParse(
            'https://a.example.com,,http://b.example.com',
          );
        });

        it('should fail naming the entry index after dropping empty entries', () => {
          expect(
            parseResult.error?.issues.map(
              (issue: z.core.$ZodIssue): [PropertyKey[], string] => [
                issue.path,
                issue.message,
              ],
            ),
          ).toStrictEqual([[[1], 'expected an https URL']]);
        });
      });
    });

    describe('having a value that is not a string', () => {
      describe('when parsing it', () => {
        let parseResult: z.ZodSafeParseResult<string[]>;

        beforeAll(() => {
          parseResult = result.safeParse(1);
        });

        it('should fail expecting a list', () => {
          expect(
            parseResult.error?.issues.map(
              (issue: z.core.$ZodIssue): string => issue.message,
            ),
          ).toStrictEqual(['expected a comma-separated list']);
        });
      });
    });
  });
});
