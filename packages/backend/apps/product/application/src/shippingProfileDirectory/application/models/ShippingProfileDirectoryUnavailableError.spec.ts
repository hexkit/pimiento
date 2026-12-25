import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingProfileDirectoryUnavailableError } from './ShippingProfileDirectoryUnavailableError.js';

describe(ShippingProfileDirectoryUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ShippingProfileDirectoryUnavailableError',
        new ShippingProfileDirectoryUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ShippingProfileDirectoryUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isShippingProfileDirectoryUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ShippingProfileDirectoryUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ShippingProfileDirectoryUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
