import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassInvalidError } from './TaxClassInvalidError.js';

describe(TaxClassInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxClassInvalidError', new TaxClassInvalidError(), true],
      [
        'an object marked by another copy of TaxClassInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxClassInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxClassInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxClassInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
