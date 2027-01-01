import { beforeAll, describe, expect, it } from 'vitest';

import { CartPersistenceUnavailableError } from './CartPersistenceUnavailableError.js';

describe(CartPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a CartPersistenceUnavailableError',
        new CartPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of CartPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isCartPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'CartPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = CartPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
