import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassInUseError } from './TaxClassInUseError.js';

describe(TaxClassInUseError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxClassInUseError', new TaxClassInUseError(), true],
      [
        'an object marked by another copy of TaxClassInUseError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxClassInUseError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxClassInUseError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxClassInUseError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
