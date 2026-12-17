import { beforeAll, describe, expect, it } from 'vitest';

import { CurrencyInvalidError } from './CurrencyInvalidError.js';

describe(CurrencyInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CurrencyInvalidError', new CurrencyInvalidError(), true],
      [
        'an object marked by another copy of CurrencyInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isCurrencyInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CurrencyInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CurrencyInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
