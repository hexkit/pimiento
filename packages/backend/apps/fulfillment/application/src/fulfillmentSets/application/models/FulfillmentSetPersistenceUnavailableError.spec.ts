import { beforeAll, describe, expect, it } from 'vitest';

import { FulfillmentSetPersistenceUnavailableError } from './FulfillmentSetPersistenceUnavailableError.js';

describe(FulfillmentSetPersistenceUnavailableError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a FulfillmentSetPersistenceUnavailableError',
        new FulfillmentSetPersistenceUnavailableError(),
        true,
      ],
      [
        'an object marked by another copy of FulfillmentSetPersistenceUnavailableError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isFulfillmentSetPersistenceUnavailableError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'FulfillmentSetPersistenceUnavailableError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = FulfillmentSetPersistenceUnavailableError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
