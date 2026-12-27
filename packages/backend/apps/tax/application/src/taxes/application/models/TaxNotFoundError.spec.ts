import { beforeAll, describe, expect, it } from 'vitest';

import { TaxNotFoundError } from './TaxNotFoundError.js';

describe(TaxNotFoundError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxNotFoundError', new TaxNotFoundError(), true],
      [
        'an object marked by another copy of TaxNotFoundError',
        {
          [Symbol.for('@pimiento/backend-tax-application/isTaxNotFoundError')]:
            true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxNotFoundError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxNotFoundError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
