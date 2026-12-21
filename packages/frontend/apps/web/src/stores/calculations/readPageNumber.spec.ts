import { beforeAll, describe, expect, it } from 'vitest';

import { readPageNumber } from './readPageNumber.ts';

describe(readPageNumber, () => {
  describe.each<[string, string | string[] | undefined, number]>([
    ['a natural number', '3', 3],
    ['undefined', undefined, 1],
    ['zero', '0', 1],
    ['a negative number', '-2', 1],
    ['a decimal number', '1.5', 1],
    ['text', 'last', 1],
    ['a number too long to be a page', '1234567890', 1],
    ['several values', ['2', '3'], 1],
  ])(
    'having %s',
    (
      _: string,
      valueFixture: string | string[] | undefined,
      expected: number,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readPageNumber(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
