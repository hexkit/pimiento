import {
  TaxEffect,
  TaxPlace,
  TaxRelationKind,
  UntaxedCategory,
} from '@pimiento/backend-tax-grpc';

import { addTaxConditions } from '../calculations/addTaxConditions.js';
import { buildLineAttributeCondition } from '../calculations/buildLineAttributeCondition.js';
import { buildOneOfTextsTest } from '../calculations/buildOneOfTextsTest.js';
import { buildRateRule } from '../calculations/buildRateRule.js';
import { buildUntaxedTreatment } from '../calculations/buildUntaxedTreatment.js';
import { buildUpToTest } from '../calculations/buildUpToTest.js';
import { type SeedTax } from '../models/SeedTax.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';
import { CAR_ATTRIBUTE_KEYS } from './carAttributeKeys.js';
import { SHIPPING_FOLLOWS_ITEMS_RULE } from './shippingFollowsItemsRule.js';
import { SPANISH_TAX_CLASS_NAMES } from './spanishTaxClassNames.js';
import {
  BUYER_IS_BUSINESS,
  DESTINATION_IS_OUTSIDE_CANARY_ISLANDS,
  GOODS_ARE_DELIVERED,
  ORDER_IS_UP_TO_150_EUROS,
  ORIGIN_IS_OUTSIDE_CANARY_ISLANDS,
} from './spanishTaxConditions.js';
import {
  CANARY_CAR_REQUIREMENT_NAME,
  CANARY_RETAILER_REQUIREMENT_NAME,
} from './spanishTaxRequirements.js';
import { CANARY_ISLANDS_ZONE_NAME } from './spanishTaxZones.js';

const IMPORT_IGIC_TAX_NAME: string = 'Import IGIC';

/** Decreto Legislativo 1/2025, article 39. */
const IGIC_CAR_RULES: readonly SeedTaxRule[] = [
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.fuel,
        buildOneOfTextsTest('electric'),
      ),
    ],
    description: 'electric cars',
    percentage: 0,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.fuel,
        buildOneOfTextsTest('hybrid'),
      ),
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.co2GramsPerKilometre,
        buildUpToTest(110n),
      ),
    ],
    description: 'hybrid cars up to 110 g/km of CO2',
    percentage: 0,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    description: 'cars for people with reduced mobility',
    percentage: 3,
    requirementNames: [CANARY_CAR_REQUIREMENT_NAME],
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    conditions: [
      buildLineAttributeCondition(
        CAR_ATTRIBUTE_KEYS.fiscalHorsepower,
        buildUpToTest(11n),
      ),
    ],
    description: 'cars up to 11 fiscal horsepower',
    percentage: 9.5,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    description: 'cars above 11 fiscal horsepower',
    percentage: 15,
  }),
];

/** Decreto Legislativo 1/2025, articles 32 to 37. */
const IGIC_ALCOHOL_AND_TOBACCO_RULES: readonly SeedTaxRule[] = [
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cigarettes],
    description: 'tobacco',
    percentage: 20,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.spirits],
    description: 'spirits',
    percentage: 15,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.wine],
    description: 'wine and beer',
    percentage: 7,
  }),
];

const IGIC_RATE_RULES: readonly SeedTaxRule[] = [
  buildRateRule({
    classNames: [
      SPANISH_TAX_CLASS_NAMES.books,
      SPANISH_TAX_CLASS_NAMES.bread,
      SPANISH_TAX_CLASS_NAMES.meat,
      SPANISH_TAX_CLASS_NAMES.medicines,
      SPANISH_TAX_CLASS_NAMES.periodProducts,
      SPANISH_TAX_CLASS_NAMES.produce,
    ],
    description: 'zero rate',
    percentage: 0,
  }),
  buildRateRule({
    classNames: [
      SPANISH_TAX_CLASS_NAMES.bags,
      SPANISH_TAX_CLASS_NAMES.clothing,
      SPANISH_TAX_CLASS_NAMES.footwear,
      SPANISH_TAX_CLASS_NAMES.notebooks,
      SPANISH_TAX_CLASS_NAMES.preserves,
    ],
    description: 'super-reduced rate',
    percentage: 3,
  }),
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.softDrinks],
    conditions: [
      buildLineAttributeCondition(
        'sugarGramsPer100Millilitres',
        buildUpToTest(5n),
      ),
    ],
    description: 'soft drinks up to 5 g of sugar per 100 ml',
    percentage: 5,
  }),
  ...IGIC_CAR_RULES,
  buildRateRule({ description: 'general rate', percentage: 7 }),
];

/** What the store charges when the goods are already on the islands. */
const IGIC_TAX: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_CHARGE,
  name: 'IGIC',
  place: TaxPlace.TAX_PLACE_ORIGIN,
  relations: [],
  rules: [
    SHIPPING_FOLLOWS_ITEMS_RULE,
    {
      classNames: [],
      conditions: [DESTINATION_IS_OUTSIDE_CANARY_ISLANDS],
      name: 'Export',
      requirementNames: [],
      treatment: buildUntaxedTreatment(
        UntaxedCategory.UNTAXED_CATEGORY_EXPORT,
        'Leaves the Canary Islands',
      ),
    },
    ...IGIC_ALCOHOL_AND_TOBACCO_RULES,
    ...IGIC_RATE_RULES,
  ],
  zoneName: CANARY_ISLANDS_ZONE_NAME,
};

/** What the importer pays when the goods arrive, from the mainland too. */
const IMPORT_IGIC_TAX: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_REPORT,
  name: IMPORT_IGIC_TAX_NAME,
  place: TaxPlace.TAX_PLACE_DESTINATION,
  relations: [],
  rules: [
    SHIPPING_FOLLOWS_ITEMS_RULE,
    ...addTaxConditions(
      [
        ...IGIC_ALCOHOL_AND_TOBACCO_RULES,
        {
          classNames: [],
          conditions: [ORDER_IS_UP_TO_150_EUROS],
          name: 'Up to €150',
          requirementNames: [],
          treatment: buildUntaxedTreatment(
            UntaxedCategory.UNTAXED_CATEGORY_EXEMPT,
            'Low-value import, article 14.11 of Ley 20/1991',
          ),
        },
        ...IGIC_RATE_RULES,
      ],
      [GOODS_ARE_DELIVERED, ORIGIN_IS_OUTSIDE_CANARY_ISLANDS],
    ),
  ],
  zoneName: CANARY_ISLANDS_ZONE_NAME,
};

/**
 * Decreto Legislativo 1/2025, article 70. Its rate is always a tenth of the
 * IGIC, so it is a tax on the amount of the IGIC.
 */
const CANARY_RETAILER_SURCHARGE_TAX: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_REPORT,
  name: 'Recargo minorista of the import IGIC',
  place: TaxPlace.TAX_PLACE_DESTINATION,
  relations: [
    {
      kind: TaxRelationKind.TAX_RELATION_KIND_BASE_IS,
      relatedTaxName: IMPORT_IGIC_TAX_NAME,
    },
  ],
  rules: [
    buildRateRule({
      conditions: [
        GOODS_ARE_DELIVERED,
        ORIGIN_IS_OUTSIDE_CANARY_ISLANDS,
        BUYER_IS_BUSINESS,
      ],
      description: 'a tenth of the IGIC',
      percentage: 10,
      requirementNames: [CANARY_RETAILER_REQUIREMENT_NAME],
    }),
  ],
  zoneName: CANARY_ISLANDS_ZONE_NAME,
};

export const CANARY_ISLANDS_TAXES: readonly SeedTax[] = [
  IGIC_TAX,
  IMPORT_IGIC_TAX,
  CANARY_RETAILER_SURCHARGE_TAX,
];
