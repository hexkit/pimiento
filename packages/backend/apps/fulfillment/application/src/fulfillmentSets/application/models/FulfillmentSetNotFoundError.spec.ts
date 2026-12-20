import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentSetNotFoundError } from './FulfillmentSetNotFoundError.js';

describe(FulfillmentSetNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a FulfillmentSetNotFoundError',
        new FulfillmentSetNotFoundError(),
        true,
      ],
      [
        'an object marked by another copy of FulfillmentSetNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isFulfillmentSetNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'FulfillmentSetNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = FulfillmentSetNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
