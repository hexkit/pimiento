import { beforeAll, describe, expect, it } from 'vitest';

import { AccessForbiddenError } from './AccessForbiddenError.js';

describe(AccessForbiddenError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a AccessForbiddenError', new AccessForbiddenError(), true],
      [
        'an object marked by another copy of AccessForbiddenError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isAccessForbiddenError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'AccessForbiddenError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = AccessForbiddenError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
