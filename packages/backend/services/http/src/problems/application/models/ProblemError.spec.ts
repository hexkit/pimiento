import { beforeAll, describe, expect, it } from 'vitest';

import { ProblemError } from './ProblemError.js';

describe(ProblemError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a ProblemError', new ProblemError('user-not-found'), true],
      [
        'an object marked by another copy of ProblemError',
        {
          [Symbol.for('@pimiento/backend-http-service/isProblemError')]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'ProblemError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProblemError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
