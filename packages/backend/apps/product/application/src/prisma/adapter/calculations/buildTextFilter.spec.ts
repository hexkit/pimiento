import { beforeAll, describe, expect, it } from 'vitest';

import { buildTextFilter, type TextFilterCriteria } from './buildTextFilter.js';

describe(buildTextFilter, () => {
  describe.each<[string, TextFilterCriteria, unknown]>([
    ['no text', { contains: undefined, equals: undefined }, undefined],
    [
      'a contained text with LIKE wildcards',
      { contains: '50%_off', equals: undefined },
      { contains: '50\\%\\_off', mode: 'insensitive' },
    ],
    [
      'an equal text with LIKE wildcards',
      { contains: undefined, equals: '%_' },
      { equals: '\\%\\_', mode: 'insensitive' },
    ],
    [
      'both texts',
      { contains: 'Summ', equals: 'Summer' },
      { contains: 'Summ', equals: 'Summer', mode: 'insensitive' },
    ],
  ])(
    'having %s',
    (_: string, criteriaFixture: TextFilterCriteria, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTextFilter(criteriaFixture);
        });

        it('should return the filter', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
