import { beforeAll, describe, expect, it } from 'vitest';

import { TaxRequirementInvalidError } from './TaxRequirementInvalidError.js';

describe(TaxRequirementInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxRequirementInvalidError', new TaxRequirementInvalidError(), true],
      [
        'an object marked by another copy of TaxRequirementInvalidError',
        {
          [Symbol.for(
            '@pimiento/backend-tax-application/isTaxRequirementInvalidError',
          )]: true,
        },
        true,
      ],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
      ['a string', 'TaxRequirementInvalidError', false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxRequirementInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
