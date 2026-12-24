import { beforeAll, describe, expect, it } from 'vitest';

import { PriceServiceUnavailableError } from './PriceServiceUnavailableError.js';

describe(PriceServiceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PriceServiceUnavailableError',
        new PriceServiceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of PriceServiceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isPriceServiceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceServiceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceServiceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
