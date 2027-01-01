import { beforeAll, describe, expect, it } from 'vitest';

import { UserEntityRefPersistenceUnavailableError } from './UserEntityRefPersistenceUnavailableError.js';

describe(UserEntityRefPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a UserEntityRefPersistenceUnavailableError',
        new UserEntityRefPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of UserEntityRefPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isUserEntityRefPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'UserEntityRefPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = UserEntityRefPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
