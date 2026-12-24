import { beforeAll, describe, expect, it } from 'vitest';

import { PriceInvalidError } from './PriceInvalidError.js';

describe(PriceInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a PriceInvalidError', new PriceInvalidError(), true],
      [
        'an object marked by another copy of PriceInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-fulfillment-application/isPriceInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
