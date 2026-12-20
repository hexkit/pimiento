import { beforeAll, describe, expect, it } from 'vitest';

import { InvalidUserIdsError } from './InvalidUserIdsError.js';

describe(InvalidUserIdsError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['an InvalidUserIdsError', new InvalidUserIdsError(), true],
      [
        'an object marked by another copy of InvalidUserIdsError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isInvalidUserIdsError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'InvalidUserIdsError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = InvalidUserIdsError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
