import { beforeAll, describe, expect, it } from 'vitest';

import { TaxInvalidError } from './TaxInvalidError.js';

describe(TaxInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxInvalidError', new TaxInvalidError(), true],
      [
        'an object marked by another copy of TaxInvalidError',
        {
          [Symbol.for('@pimiento/backend-tax-application/isTaxInvalidError')]:
            true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
