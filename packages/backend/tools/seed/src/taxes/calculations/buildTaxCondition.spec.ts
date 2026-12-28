import { beforeAll, describe, expect, it } from 'vitest';

import {
  type TaxCondition,
  TaxPlace,
  TaxSupplyKind,
} from '@pimiento/backend-tax-grpc';

import { TaxReferencesFixtures } from '../fixtures/TaxReferencesFixtures.js';
import { buildTaxCondition } from './buildTaxCondition.js';

describe(buildTaxCondition, () => {
  describe.each<[string, boolean, boolean]>([
    ['in a zone', true, false],
    ['outside a zone', false, true],
  ])(
    'having a condition of a place %s',
    (_: string, isInZone: boolean, negated: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxCondition(
            {
              isInZone,
              place: TaxPlace.TAX_PLACE_ORIGIN,
              zoneName: 'Mainland',
            },
            TaxReferencesFixtures.any.zoneIdByName,
          );
        });

        it('should return the condition with the tax zone', () => {
          expect(result).toStrictEqual({
            condition: {
              $case: 'place',
              place: {
                negated,
                place: TaxPlace.TAX_PLACE_ORIGIN,
                taxZoneIds: ['zone-id'],
              },
            },
          });
        });
      });
    },
  );

  describe('having another condition', () => {
    let conditionFixture: TaxCondition;

    beforeAll(() => {
      conditionFixture = {
        condition: {
          $case: 'supplyKind',
          supplyKind: { kinds: [TaxSupplyKind.TAX_SUPPLY_KIND_REMOTE] },
        },
      };
    });

    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxCondition(
          conditionFixture,
          TaxReferencesFixtures.any.zoneIdByName,
        );
      });

      it('should return the condition', () => {
        expect(result).toStrictEqual(conditionFixture);
      });
    });
  });
});
