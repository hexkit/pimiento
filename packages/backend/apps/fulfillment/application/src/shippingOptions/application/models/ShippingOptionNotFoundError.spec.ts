import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingOptionNotFoundError } from './ShippingOptionNotFoundError.js';

describe(ShippingOptionNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ShippingOptionNotFoundError',
        new ShippingOptionNotFoundError(),
        true,
      ],
      [
        'an object marked by another copy of ShippingOptionNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isShippingOptionNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ShippingOptionNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ShippingOptionNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
