import {
  TaxBuyerKind,
  type TaxCondition,
  type TaxNumberRange,
  TaxPlace,
  TaxSupplyKind,
} from '@pimiento/backend-tax-grpc';

import { type SeedTaxCondition } from '../models/SeedTaxCondition.js';
import {
  CANARY_ISLANDS_ZONE_NAME,
  EU_VAT_ZONE_NAME,
  SPANISH_VAT_ZONE_NAME,
} from './spanishTaxZones.js';

function buildOrderAmountCondition(range: TaxNumberRange): TaxCondition {
  return {
    condition: {
      $case: 'orderAmount',
      orderAmount: { currencyCode: 'eur', range },
    },
  };
}

function buildSupplyKindCondition(kind: TaxSupplyKind): TaxCondition {
  return {
    condition: { $case: 'supplyKind', supplyKind: { kinds: [kind] } },
  };
}

export const BUYER_IS_BUSINESS: SeedTaxCondition = {
  condition: {
    $case: 'buyerKind',
    buyerKind: { kind: TaxBuyerKind.TAX_BUYER_KIND_BUSINESS },
  },
};

export const GOODS_ARE_DELIVERED: SeedTaxCondition = buildSupplyKindCondition(
  TaxSupplyKind.TAX_SUPPLY_KIND_DELIVERY,
);
export const NOTHING_MOVES: SeedTaxCondition = buildSupplyKindCondition(
  TaxSupplyKind.TAX_SUPPLY_KIND_REMOTE,
);

export const ORDER_IS_ABOVE_150_EUROS: SeedTaxCondition =
  buildOrderAmountCondition({ from: { decimals: 2, value: 150_01n } });
export const ORDER_IS_UP_TO_150_EUROS: SeedTaxCondition =
  buildOrderAmountCondition({ to: { decimals: 2, value: 150_01n } });

export const DESTINATION_IS_IN_EU: SeedTaxCondition = {
  isInZone: true,
  place: TaxPlace.TAX_PLACE_DESTINATION,
  zoneName: EU_VAT_ZONE_NAME,
};
export const DESTINATION_IS_OUTSIDE_CANARY_ISLANDS: SeedTaxCondition = {
  isInZone: false,
  place: TaxPlace.TAX_PLACE_DESTINATION,
  zoneName: CANARY_ISLANDS_ZONE_NAME,
};
export const DESTINATION_IS_OUTSIDE_EU: SeedTaxCondition = {
  isInZone: false,
  place: TaxPlace.TAX_PLACE_DESTINATION,
  zoneName: EU_VAT_ZONE_NAME,
};
export const DESTINATION_IS_OUTSIDE_SPANISH_VAT: SeedTaxCondition = {
  isInZone: false,
  place: TaxPlace.TAX_PLACE_DESTINATION,
  zoneName: SPANISH_VAT_ZONE_NAME,
};
export const ORIGIN_IS_IN_EU: SeedTaxCondition = {
  isInZone: true,
  place: TaxPlace.TAX_PLACE_ORIGIN,
  zoneName: EU_VAT_ZONE_NAME,
};
export const ORIGIN_IS_IN_SPANISH_VAT: SeedTaxCondition = {
  isInZone: true,
  place: TaxPlace.TAX_PLACE_ORIGIN,
  zoneName: SPANISH_VAT_ZONE_NAME,
};
export const ORIGIN_IS_OUTSIDE_CANARY_ISLANDS: SeedTaxCondition = {
  isInZone: false,
  place: TaxPlace.TAX_PLACE_ORIGIN,
  zoneName: CANARY_ISLANDS_ZONE_NAME,
};
export const ORIGIN_IS_OUTSIDE_EU: SeedTaxCondition = {
  isInZone: false,
  place: TaxPlace.TAX_PLACE_ORIGIN,
  zoneName: EU_VAT_ZONE_NAME,
};
export const ORIGIN_IS_OUTSIDE_SPANISH_VAT: SeedTaxCondition = {
  isInZone: false,
  place: TaxPlace.TAX_PLACE_ORIGIN,
  zoneName: SPANISH_VAT_ZONE_NAME,
};
