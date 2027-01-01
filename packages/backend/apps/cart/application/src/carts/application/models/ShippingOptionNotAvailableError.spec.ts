import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingOptionNotAvailableError } from './ShippingOptionNotAvailableError.js';

describe(ShippingOptionNotAvailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ShippingOptionNotAvailableError',
        new ShippingOptionNotAvailableError(),
        true,
      ],
      [
        'an object marked by another copy of ShippingOptionNotAvailableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isShippingOptionNotAvailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ShippingOptionNotAvailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ShippingOptionNotAvailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
