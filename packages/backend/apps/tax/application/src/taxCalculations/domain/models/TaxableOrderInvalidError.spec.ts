import { beforeAll, describe, expect, it } from 'vitest';

import { TaxableOrderInvalidError } from './TaxableOrderInvalidError.js';

describe(TaxableOrderInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxableOrderInvalidError', new TaxableOrderInvalidError(), true],
      [
        'an object marked by another copy of TaxableOrderInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxableOrderInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxableOrderInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxableOrderInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
