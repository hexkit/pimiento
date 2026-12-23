import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingProfilePersistenceUnavailableError } from './ShippingProfilePersistenceUnavailableError.js';

describe(ShippingProfilePersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ShippingProfilePersistenceUnavailableError',
        new ShippingProfilePersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ShippingProfilePersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isShippingProfilePersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ShippingProfilePersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ShippingProfilePersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
