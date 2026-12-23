import { beforeAll, describe, expect, it } from 'vitest';

import { CurrencyInUseError } from './CurrencyInUseError.js';

describe(CurrencyInUseError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a CurrencyInUseError',
        new CurrencyInUseError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of CurrencyInUseError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isCurrencyInUseError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CurrencyInUseError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CurrencyInUseError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
