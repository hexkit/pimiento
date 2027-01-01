import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentServiceUnavailableError } from './FulfillmentServiceUnavailableError.js';

describe(FulfillmentServiceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a FulfillmentServiceUnavailableError',
        new FulfillmentServiceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of FulfillmentServiceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-cart-application/isFulfillmentServiceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'FulfillmentServiceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = FulfillmentServiceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
