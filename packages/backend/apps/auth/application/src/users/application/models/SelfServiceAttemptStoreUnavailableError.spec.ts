import { beforeAll, describe, expect, it } from 'vitest';

import { SelfServiceAttemptStoreUnavailableError } from './SelfServiceAttemptStoreUnavailableError.js';

describe(SelfServiceAttemptStoreUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a SelfServiceAttemptStoreUnavailableError',
        new SelfServiceAttemptStoreUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of SelfServiceAttemptStoreUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-auth-application/isSelfServiceAttemptStoreUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'SelfServiceAttemptStoreUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = SelfServiceAttemptStoreUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
