import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRequirementInUseError } from './TaxRequirementInUseError.js';

describe(TaxRequirementInUseError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxRequirementInUseError', new TaxRequirementInUseError(), true],
      [
        'an object marked by another copy of TaxRequirementInUseError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxRequirementInUseError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxRequirementInUseError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxRequirementInUseError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
