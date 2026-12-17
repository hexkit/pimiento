import { beforeAll, describe, expect, it } from 'vitest';

import { StoreInvalidError } from './StoreInvalidError.js';

describe(StoreInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a StoreInvalidError', new StoreInvalidError(), true],
      [
        'an object marked by another copy of StoreInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-store-application/isStoreInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StoreInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StoreInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
