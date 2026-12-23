import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentFindQueryInvalidError } from './FulfillmentFindQueryInvalidError.js';

describe(FulfillmentFindQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a FulfillmentFindQueryInvalidError',
        new FulfillmentFindQueryInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of FulfillmentFindQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isFulfillmentFindQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'FulfillmentFindQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = FulfillmentFindQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
