import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentSearchQueryInvalidError } from './FulfillmentSearchQueryInvalidError.js';

describe(FulfillmentSearchQueryInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a FulfillmentSearchQueryInvalidError',
        new FulfillmentSearchQueryInvalidError(),
        true,
      ],
      [
        'an object marked by another copy of FulfillmentSearchQueryInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isFulfillmentSearchQueryInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'FulfillmentSearchQueryInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = FulfillmentSearchQueryInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
