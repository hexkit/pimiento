import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingProfileNotFoundError } from './ShippingProfileNotFoundError.js';

describe(ShippingProfileNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ShippingProfileNotFoundError',
        new ShippingProfileNotFoundError(),
        true,
      ],
      [
        'an object marked by another copy of ShippingProfileNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isShippingProfileNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ShippingProfileNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ShippingProfileNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
