import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassNotFoundError } from './TaxClassNotFoundError.js';

describe(TaxClassNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxClassNotFoundError', new TaxClassNotFoundError(), true],
      [
        'an object marked by another copy of TaxClassNotFoundError',
        {
          [Symbol.for(
            '@pimiento/backend-product-application/isTaxClassNotFoundError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxClassNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxClassNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
