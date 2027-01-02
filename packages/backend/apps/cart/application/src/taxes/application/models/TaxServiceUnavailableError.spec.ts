import { beforeAll, describe, expect, it } from 'vitest';

import { TaxServiceUnavailableError } from './TaxServiceUnavailableError.js';

describe(TaxServiceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxServiceUnavailableError', new TaxServiceUnavailableError(), true],
      [
        'an object marked by another copy of TaxServiceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isTaxServiceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxServiceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxServiceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
