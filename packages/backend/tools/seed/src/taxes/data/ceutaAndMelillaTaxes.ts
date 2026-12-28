import { TaxEffect, TaxPlace } from '@pimiento/backend-tax-grpc';

import { addTaxConditions } from '../calculations/addTaxConditions.js';
import { buildBelowTest } from '../calculations/buildBelowTest.js';
import { buildLineAttributeCondition } from '../calculations/buildLineAttributeCondition.js';
import { buildOneOfTextsTest } from '../calculations/buildOneOfTextsTest.js';
import { buildRateRule } from '../calculations/buildRateRule.js';
import { type SeedTax } from '../models/SeedTax.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';
import { CAR_ATTRIBUTE_KEYS } from './carAttributeKeys.js';
import { SHIPPING_FOLLOWS_ITEMS_RULE } from './shippingFollowsItemsRule.js';
import { SPANISH_TAX_CLASS_NAMES } from './spanishTaxClassNames.js';
import { GOODS_ARE_DELIVERED } from './spanishTaxConditions.js';
import { CEUTA_ZONE_NAME, MELILLA_ZONE_NAME } from './spanishTaxZones.js';

/** The IPSI taxes the import of goods and not their resale in the city. */
function buildImportIpsiTax(
  name: string,
  zoneName: string,
  rateRules: readonly SeedTaxRule[],
): SeedTax {
  return {
    effect: TaxEffect.TAX_EFFECT_REPORT,
    name,
    place: TaxPlace.TAX_PLACE_DESTINATION,
    relations: [],
    rules: [
      SHIPPING_FOLLOWS_ITEMS_RULE,
      ...addTaxConditions(rateRules, [
        GOODS_ARE_DELIVERED,
        {
          isInZone: false,
          place: TaxPlace.TAX_PLACE_ORIGIN,
          zoneName,
        },
      ]),
    ],
    zoneName,
  };
}

/** Annex 1 of the ordinance that the tax office of Ceuta publishes. */
const CEUTA_RATE_RULES: readonly SeedTaxRule[] = [
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(CAR_ATTRIBUTE_KEYS.adaptedForDisability, {
        $case: 'flag',
        flag: true,
      }),
    ],
    description: 'cars adapted for people with a disability',
    percentage: 0.5,
  }),
  buildRateRule({
    classNames: [
      SPANISH_TAX_CLASS_NAMES.books,
      SPANISH_TAX_CLASS_NAMES.medicines,
      SPANISH_TAX_CLASS_NAMES.produce,
    ],
    description: 'books, medicines and basic food',
    percentage: 0.5,
  }),
  buildRateRule({
    classNames: [
      SPANISH_TAX_CLASS_NAMES.bread,
      SPANISH_TAX_CLASS_NAMES.meat,
      SPANISH_TAX_CLASS_NAMES.preserves,
    ],
    description: 'other food',
    percentage: 3,
  }),
  buildRateRule({
    classNames: [
      SPANISH_TAX_CLASS_NAMES.computers,
      SPANISH_TAX_CLASS_NAMES.footwear,
      SPANISH_TAX_CLASS_NAMES.notebooks,
      SPANISH_TAX_CLASS_NAMES.periodProducts,
      SPANISH_TAX_CLASS_NAMES.softDrinks,
    ],
    description: 'other goods of the 7% list',
    percentage: 7,
  }),
  buildRateRule({ description: 'most goods', percentage: 10 }),
];

/** Annex 1 of the ordinance, BOME Extra 4 of 31 January 2022. */
const MELILLA_RATE_RULES: readonly SeedTaxRule[] = [
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.fuel,
        buildOneOfTextsTest('electric'),
      ),
    ],
    description: 'electric cars',
    percentage: 0.5,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.fuel,
        buildOneOfTextsTest('hybrid'),
      ),
    ],
    description: 'hybrid cars',
    percentage: 3,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.fuel,
        buildOneOfTextsTest('petrol'),
      ),
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.engineCubicCentimetres,
        buildBelowTest(1_600n),
      ),
    ],
    description: 'petrol cars below 1,600 cc',
    percentage: 5,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.fuel,
        buildOneOfTextsTest('diesel'),
      ),
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.engineCubicCentimetres,
        buildBelowTest(2_000n),
      ),
    ],
    description: 'diesel cars below 2,000 cc',
    percentage: 5,
  }),
  buildRateRule({
    classNames: [
      SPANISH_TAX_CLASS_NAMES.books,
      SPANISH_TAX_CLASS_NAMES.bread,
      SPANISH_TAX_CLASS_NAMES.meat,
      SPANISH_TAX_CLASS_NAMES.medicines,
      SPANISH_TAX_CLASS_NAMES.produce,
    ],
    description: 'books, medicines and basic food',
    percentage: 0.5,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.preserves],
    description: 'preserves and sauces',
    percentage: 4,
  }),
  buildRateRule({
    classNames: [
      SPANISH_TAX_CLASS_NAMES.clothing,
      SPANISH_TAX_CLASS_NAMES.footwear,
    ],
    description: 'clothing and footwear',
    percentage: 5,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.periodProducts],
    description: 'period products',
    percentage: 7,
  }),
  buildRateRule({ description: 'most goods', percentage: 10 }),
];

export const CEUTA_AND_MELILLA_TAXES: readonly SeedTax[] = [
  buildImportIpsiTax('Import IPSI of Ceuta', CEUTA_ZONE_NAME, CEUTA_RATE_RULES),
  buildImportIpsiTax(
    'Import IPSI of Melilla',
    MELILLA_ZONE_NAME,
    MELILLA_RATE_RULES,
  ),
];
