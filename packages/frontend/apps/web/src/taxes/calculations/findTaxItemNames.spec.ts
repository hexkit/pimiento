import { beforeAll, describe, expect, it } from 'vitest';

import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { findTaxItemNames } from './findTaxItemNames.ts';

describe(findTaxItemNames, () => {
  describe.each<[string, string[], string[]]>([
    ['a listed id', [TaxClassFixtures.any.id], [TaxClassFixtures.any.name]],
    ['an unlisted id', ['unlisted-id'], ['unlisted-id']],
    ['no ids', [], []],
  ])('having %s', (_: string, inputFixture: string[], expected: string[]) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = findTaxItemNames([TaxClassFixtures.any], inputFixture);
      });

      it('should return the names', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
