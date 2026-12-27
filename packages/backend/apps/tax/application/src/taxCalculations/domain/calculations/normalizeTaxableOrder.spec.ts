import { beforeAll, describe, expect, it } from 'vitest';

import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { normalizeTaxableOrder } from './normalizeTaxableOrder.js';

describe(normalizeTaxableOrder, () => {
  describe('having identifiers in upper case', () => {
    describe('when called', () => {
      let result: TaxableOrder;

      beforeAll(() => {
        result = normalizeTaxableOrder({
          ...TaxableOrderFixtures.any,
          deliveries: [
            {
              charges: [
                { ...TaxableOrderFixtures.anyShippingCharge, taxClassId: 'AB' },
              ],
              destination: TaxableOrderFixtures.madrid,
              id: 'DELIVERY',
              origin: TaxableOrderFixtures.madrid,
            },
          ],
          items: [
            { ...TaxableOrderFixtures.anyItem, taxClassId: 'CD' },
            TaxableOrderFixtures.anyItem,
          ],
          requirementAnswers: [
            { isMet: true, lineIds: ['ITEM'], taxRequirementId: 'EF' },
          ],
        });
      });

      it('should lower the ones of tax classes', () => {
        expect([
          result.deliveries[0]?.charges[0]?.taxClassId,
          ...result.items.map(({ taxClassId }: TaxableItem) => taxClassId),
        ]).toStrictEqual(['ab', 'cd', null]);
      });

      it('should lower the ones of tax requirements, and keep the ones of lines', () => {
        expect(result.requirementAnswers).toStrictEqual([
          { isMet: true, lineIds: ['ITEM'], taxRequirementId: 'ef' },
        ]);
      });

      it('should keep the ones of deliveries', () => {
        expect(result.deliveries[0]?.id).toBe('DELIVERY');
      });
    });
  });
});
