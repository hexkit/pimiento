import { beforeAll, describe, expect, it } from 'vitest';

import { readRepeatedFilter } from './readRepeatedFilter.js';

describe(readRepeatedFilter, () => {
  describe.each<[string, string[] | undefined, string[] | undefined]>([
    ['undefined values', undefined, undefined],
    ['no values', [], undefined],
    ['values', ['usd', 'eur'], ['usd', 'eur']],
  ])(
    'having %s',
    (
      _: string,
      valuesFixture: string[] | undefined,
      expected: string[] | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readRepeatedFilter(valuesFixture);
        });

        it('should return the filter', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
