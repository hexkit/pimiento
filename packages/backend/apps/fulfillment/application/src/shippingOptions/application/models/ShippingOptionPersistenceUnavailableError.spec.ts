import { beforeAll, describe, expect, it } from 'vitest';

import { ShippingOptionPersistenceUnavailableError } from './ShippingOptionPersistenceUnavailableError.js';

describe(ShippingOptionPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a ShippingOptionPersistenceUnavailableError',
        new ShippingOptionPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of ShippingOptionPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isShippingOptionPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ShippingOptionPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ShippingOptionPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
