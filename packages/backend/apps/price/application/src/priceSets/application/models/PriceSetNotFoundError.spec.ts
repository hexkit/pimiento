import { beforeAll, describe, expect, it } from 'vitest';

import { PriceSetNotFoundError } from './PriceSetNotFoundError.js';

describe(PriceSetNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      [
        'a PriceSetNotFoundError',
        new PriceSetNotFoundError(new Error('cause fixture')),
        true,
      ],
      [
        'an object marked by another copy of PriceSetNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-price-application/isPriceSetNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'PriceSetNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = PriceSetNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
