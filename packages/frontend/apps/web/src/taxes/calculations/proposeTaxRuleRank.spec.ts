import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRule } from '@pimiento/backend-http';

import { TaxRuleFixtures } from '../fixtures/TaxRuleFixtures.ts';
import { proposeTaxRuleRank } from './proposeTaxRuleRank.ts';

describe(proposeTaxRuleRank, () => {
  describe.each<[string, TaxRule[], number]>([
    ['no tax rules', [], 10],
    [
      'tax rules',
      [TaxRuleFixtures.any, { ...TaxRuleFixtures.any, rank: 20 }],
      40,
    ],
  ])('having %s', (_: string, inputFixture: TaxRule[], expected: number) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = proposeTaxRuleRank(inputFixture);
      });

      it('should return the highest rank plus 10', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
