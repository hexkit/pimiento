import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingProfileEntityRefPersistenceUnavailableError } from './ShippingProfileEntityRefPersistenceUnavailableError.js';

describe(ShippingProfileEntityRefPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ShippingProfileEntityRefPersistenceUnavailableError',
        new ShippingProfileEntityRefPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ShippingProfileEntityRefPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isShippingProfileEntityRefPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      [
        'a string',
        'ShippingProfileEntityRefPersistenceUnavailableError',
        false,
      ],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result =
            ShippingProfileEntityRefPersistenceUnavailableError.is(
              valueFixture,
            );
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
