import { beforeAll, describe, expect, it } from 'vitest';

import { EnvironmentInvalidError } from './EnvironmentInvalidError.js';

describe(EnvironmentInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a EnvironmentInvalidError',
        new EnvironmentInvalidError('message fixture'),
        true,
      ],
      [
        'an object marked by another copy of EnvironmentInvalidError',
        {
          [Symbol.for('@pimiento/backend-env/isEnvironmentInvalidError')]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'EnvironmentInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = EnvironmentInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
