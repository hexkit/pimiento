import { beforeAll, describe, expect, it } from 'vitest';

import { TooManyAttemptsError } from './TooManyAttemptsError.js';

describe(TooManyAttemptsError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TooManyAttemptsError', new TooManyAttemptsError(60), true],
      [
        'an object marked by another copy of TooManyAttemptsError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isTooManyAttemptsError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TooManyAttemptsError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TooManyAttemptsError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
