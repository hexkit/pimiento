import { beforeAll, describe, expect, it } from 'vitest';

import { UnknownTaxFactsError } from './UnknownTaxFactsError.js';

describe(UnknownTaxFactsError, () => {
  describe('.is', () => {
    describe.each<[string, unknown, boolean]>([
      ['an UnknownTaxFactsError', new UnknownTaxFactsError([]), true],
      ['an Error', new Error('error fixture'), false],
      ['null', null, false],
    ])('having %s', (_: string, valueFixture: unknown, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = UnknownTaxFactsError.is(valueFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    });
  });
});
