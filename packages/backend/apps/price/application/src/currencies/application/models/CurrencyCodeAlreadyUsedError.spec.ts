import { beforeAll, describe, expect, it } from 'vitest';

import { CurrencyCodeAlreadyUsedError } from './CurrencyCodeAlreadyUsedError.js';

describe(CurrencyCodeAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a CurrencyCodeAlreadyUsedError',
        new CurrencyCodeAlreadyUsedError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of CurrencyCodeAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isCurrencyCodeAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CurrencyCodeAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CurrencyCodeAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
