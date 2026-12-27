import { beforeAll, describe, expect, it } from 'vitest';

import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type TaxRuleMatch } from '../../../taxRules/domain/models/TaxRuleMatch.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { TaxAddressFixtures } from '../../../taxZones/domain/fixtures/TaxAddressFixtures.js';
import { type TaxAddress } from '../../../taxZones/domain/models/TaxAddress.js';
import { TaxAddressField } from '../../../taxZones/domain/models/TaxAddressField.js';
import { type Truth } from '../../../truths/domain/models/Truth.js';
import { TaxableOrderFixtures } from '../fixtures/TaxableOrderFixtures.js';
import { TaxScheduleFixtures } from '../fixtures/TaxScheduleFixtures.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxLine } from '../models/TaxLine.js';
import { TaxLineType } from '../models/TaxLineType.js';
import { type UnknownTaxFact } from '../models/UnknownTaxFact.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { buildTaxCalculationContext } from './buildTaxCalculationContext.js';
import { buildTaxLines } from './buildTaxLines.js';
import { evaluateFollowedItems } from './evaluateFollowedItems.js';

const BOOK_FIXTURE: TaxableItem = TaxableOrderFixtures.buildItem('book', '20', {
  taxClassId: 'book',
});
const VEHICLE_FIXTURE: TaxableItem = TaxableOrderFixtures.buildItem(
  'car',
  '20000',
  { taxClassId: 'vehicle' },
);

function buildSchedule(
  taxId: string,
  match: Partial<TaxRuleMatch>,
): TaxSchedule {
  return TaxScheduleFixtures.buildForSpain(
    [
      TaxScheduleFixtures.buildTax('tax'),
      TaxScheduleFixtures.buildTax('other'),
    ],
    [
      TaxScheduleFixtures.buildTaxRule(
        taxId,
        'vehicles',
        TaxScheduleFixtures.buildPercentage('0.21'),
        { taxClassIds: ['vehicle'], ...match },
      ),
    ],
  );
}

describe(evaluateFollowedItems, () => {
  describe.each<
    [
      string,
      readonly TaxableItem[],
      TaxAddress,
      TaxSchedule,
      Truth<UnknownTaxFact>,
    ]
  >([
    [
      'an item that the tax reaches',
      [BOOK_FIXTURE, VEHICLE_FIXTURE],
      TaxableOrderFixtures.madrid,
      buildSchedule('tax', {}),
      { holds: true, isDecided: true },
    ],
    [
      'an item that the tax could reach with an unknown address',
      [VEHICLE_FIXTURE],
      TaxAddressFixtures.empty,
      buildSchedule('tax', {}),
      {
        isDecided: false,
        missing: [
          {
            field: TaxAddressField.countryCode,
            place: TaxPlace.destination,
            type: UnknownTaxFactType.addressField,
          },
        ],
      },
    ],
    [
      'an item that the tax could reach with an unanswered requirement',
      [VEHICLE_FIXTURE],
      TaxableOrderFixtures.madrid,
      buildSchedule('tax', { taxRequirementIds: ['proof'] }),
      {
        isDecided: false,
        missing: [
          {
            lineId: null,
            taxRequirementId: 'proof',
            type: UnknownTaxFactType.requirement,
          },
        ],
      },
    ],
    [
      'an item of another tax class, with an unknown address',
      [BOOK_FIXTURE],
      TaxAddressFixtures.empty,
      buildSchedule('tax', {}),
      { holds: false, isDecided: true },
    ],
    [
      'an item that only another tax reaches',
      [VEHICLE_FIXTURE],
      TaxableOrderFixtures.madrid,
      buildSchedule('other', {}),
      { holds: false, isDecided: true },
    ],
  ])(
    'having a charge that follows %s',
    (
      _: string,
      itemsFixture: readonly TaxableItem[],
      destinationFixture: TaxAddress,
      scheduleFixture: TaxSchedule,
      expected: Truth<UnknownTaxFact>,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          const order: TaxableOrder = TaxableOrderFixtures.buildOrder(
            itemsFixture,
            {
              deliveries: [
                {
                  charges: [TaxableOrderFixtures.anyShippingCharge],
                  destination: destinationFixture,
                  id: 'delivery',
                  origin: TaxableOrderFixtures.madrid,
                },
              ],
            },
          );

          result = buildTaxLines(order)
            .filter(
              ({ type }: TaxLine): boolean =>
                type === TaxLineType.shippingCharge,
            )
            .map((line: TaxLine): Truth<UnknownTaxFact> =>
              evaluateFollowedItems(
                TaxScheduleFixtures.buildTax('tax'),
                line,
                buildTaxCalculationContext(order, scheduleFixture),
              ),
            );
        });

        it('should return the expected truth', () => {
          expect(result).toStrictEqual([expected]);
        });
      });
    },
  );
});
