import { beforeAll, describe, expect, it } from 'vitest';

import { TaxFindQueryInvalidError } from './TaxFindQueryInvalidError.js';

describe(TaxFindQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxFindQueryInvalidError', new TaxFindQueryInvalidError(), true],
      [
        'an object marked by another copy of TaxFindQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxFindQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxFindQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxFindQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
