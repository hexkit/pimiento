import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxConditionCreation } from '@pimiento/backend-http';

import { buildEveryTaxCondition } from './buildEveryTaxCondition.js';

describe(buildEveryTaxCondition, () => {
  describe('when called', () => {
    let result: TaxConditionCreation[];

    beforeAll(() => {
      result = buildEveryTaxCondition('tax-zone-id', 'eur');
    });

    it('should return every type of condition', () => {
      expect(
        new Set(result.map(({ type }: TaxConditionCreation): string => type)),
      ).toStrictEqual(
        new Set([
          'attribute',
          'buyer-kind',
          'order-amount',
          'place',
          'same-place',
          'supply-kind',
        ]),
      );
    });

    it('should use the tax zone and the currency', () => {
      expect(result).toContainEqual({
        isNegated: true,
        place: 'origin',
        taxZoneIds: ['tax-zone-id'],
        type: 'place',
      });
      expect(result).toContainEqual({
        currencyCode: 'eur',
        range: { from: null, to: { decimals: 2, value: 15000 } },
        type: 'order-amount',
      });
    });
  });
});
