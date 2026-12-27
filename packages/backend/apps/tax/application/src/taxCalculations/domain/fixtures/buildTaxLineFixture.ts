import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { TaxSupplyKind } from '../../../taxConditions/domain/models/TaxSupplyKind.js';
import { buildFraction } from '../calculations/buildFraction.js';
import { type TaxLine } from '../models/TaxLine.js';
import { TaxLineType } from '../models/TaxLineType.js';
import { TaxableOrderFixtures } from './TaxableOrderFixtures.js';

/** The line of an item, with its order and its schedule as the context. */
export function buildTaxLineFixture(
  properties: Partial<TaxLine> = {},
): TaxLine {
  return {
    addressByPlace: {
      [TaxPlace.buyer]: TaxableOrderFixtures.madrid,
      [TaxPlace.destination]: TaxableOrderFixtures.madrid,
      [TaxPlace.origin]: TaxableOrderFixtures.madrid,
      [TaxPlace.seller]: TaxableOrderFixtures.madrid,
    },
    amount: buildFraction(100n),
    amountIncludesTax: false,
    attributes: new Map(),
    followedItems: [],
    id: 'item',
    quantity: buildFraction(1n),
    supplyKind: TaxSupplyKind.delivery,
    taxClassId: null,
    type: TaxLineType.item,
    ...properties,
  };
}
