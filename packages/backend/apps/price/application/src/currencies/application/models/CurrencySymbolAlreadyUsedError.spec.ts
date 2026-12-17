import { beforeAll, describe, expect, it } from 'vitest';

import { CurrencySymbolAlreadyUsedError } from './CurrencySymbolAlreadyUsedError.js';

describe(CurrencySymbolAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a CurrencySymbolAlreadyUsedError',
        new CurrencySymbolAlreadyUsedError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of CurrencySymbolAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isCurrencySymbolAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CurrencySymbolAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CurrencySymbolAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
