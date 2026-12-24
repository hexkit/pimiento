import { beforeAll, describe, expect, it } from 'vitest';

import { CurrencyNotFoundError } from './CurrencyNotFoundError.js';

describe(CurrencyNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a CurrencyNotFoundError', new CurrencyNotFoundError(), true],
      [
        'an object marked by another copy of CurrencyNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isCurrencyNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CurrencyNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CurrencyNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
