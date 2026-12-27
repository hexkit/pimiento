import { beforeAll, describe, expect, it } from 'vitest';

import { TaxMessageInvalidError } from './TaxMessageInvalidError.js';

describe(TaxMessageInvalidError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['a TaxMessageInvalidError', new TaxMessageInvalidError(), true],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = TaxMessageInvalidError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
