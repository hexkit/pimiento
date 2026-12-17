import { beforeAll, describe, expect, it } from 'vitest';

import { StoreNameAlreadyUsedError } from './StoreNameAlreadyUsedError.js';

describe(StoreNameAlreadyUsedError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a StoreNameAlreadyUsedError', new StoreNameAlreadyUsedError(), true],
      [
        'an object marked by another copy of StoreNameAlreadyUsedError',
        {
          [Symbol.for(
            '@pimiento/backend-store-application/isStoreNameAlreadyUsedError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'StoreNameAlreadyUsedError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = StoreNameAlreadyUsedError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
