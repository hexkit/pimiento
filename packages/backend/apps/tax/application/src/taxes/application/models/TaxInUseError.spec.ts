import { beforeAll, describe, expect, it } from 'vitest';

import { TaxInUseError } from './TaxInUseError.js';

describe(TaxInUseError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxInUseError', new TaxInUseError(), true],
      [
        'an object marked by another copy of TaxInUseError',
        {
          [Symbol.for('@pimiento/backend-tax-application/isTaxInUseError')]:
            true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxInUseError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxInUseError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
