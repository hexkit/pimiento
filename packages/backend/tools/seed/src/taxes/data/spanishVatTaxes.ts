import {
  TaxEffect,
  TaxPlace,
  type TaxTreatment,
  UntaxedCategory,
} from '@pimiento/backend-tax-grpc';

import { addTaxConditions } from '../calculations/addTaxConditions.js';
import { buildRateRule } from '../calculations/buildRateRule.js';
import { buildUntaxedTreatment } from '../calculations/buildUntaxedTreatment.js';
import { type SeedTax } from '../models/SeedTax.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';
import { SHIPPING_FOLLOWS_ITEMS_RULE } from './shippingFollowsItemsRule.js';
import { SPANISH_TAX_CLASS_NAMES } from './spanishTaxClassNames.js';
import {
  BUYER_IS_BUSINESS,
  DESTINATION_IS_IN_EU,
  DESTINATION_IS_OUTSIDE_EU,
  DESTINATION_IS_OUTSIDE_SPANISH_VAT,
  GOODS_ARE_DELIVERED,
  NOTHING_MOVES,
  ORDER_IS_ABOVE_150_EUROS,
  ORDER_IS_UP_TO_150_EUROS,
  ORIGIN_IS_IN_EU,
  ORIGIN_IS_IN_SPANISH_VAT,
  ORIGIN_IS_OUTSIDE_EU,
  ORIGIN_IS_OUTSIDE_SPANISH_VAT,
} from './spanishTaxConditions.js';
import {
  CAR_REQUIREMENT_NAME,
  EU_VAT_NUMBER_REQUIREMENT_NAME,
  SURCHARGE_REQUIREMENT_NAME,
} from './spanishTaxRequirements.js';
import { SPANISH_VAT_ZONE_NAME } from './spanishTaxZones.js';

const SUPER_REDUCED_CLASS_NAMES: readonly string[] = [
  SPANISH_TAX_CLASS_NAMES.books,
  SPANISH_TAX_CLASS_NAMES.bread,
  SPANISH_TAX_CLASS_NAMES.medicines,
  SPANISH_TAX_CLASS_NAMES.periodProducts,
  SPANISH_TAX_CLASS_NAMES.produce,
];
const REDUCED_CLASS_NAMES: readonly string[] = [
  SPANISH_TAX_CLASS_NAMES.meat,
  SPANISH_TAX_CLASS_NAMES.preserves,
];
const EXCISE_CLASS_NAMES: readonly string[] = [
  SPANISH_TAX_CLASS_NAMES.cigarettes,
  SPANISH_TAX_CLASS_NAMES.spirits,
  SPANISH_TAX_CLASS_NAMES.wine,
];

/** Ley 37/1992, articles 90 and 91. */
const VAT_RATE_RULES: readonly SeedTaxRule[] = [
  buildRateRule({
    classNames: [SPANISH_TAX_CLASS_NAMES.cars],
    description: 'cars for people with reduced mobility',
    percentage: 4,
    requirementNames: [CAR_REQUIREMENT_NAME],
  }),
  buildRateRule({
    classNames: SUPER_REDUCED_CLASS_NAMES,
    description: 'super-reduced rate',
    percentage: 4,
  }),
  buildRateRule({
    classNames: REDUCED_CLASS_NAMES,
    description: 'reduced rate',
    percentage: 10,
  }),
  buildRateRule({ description: 'general rate', percentage: 21 }),
];

const PAID_AT_CUSTOMS_TREATMENT: TaxTreatment = buildUntaxedTreatment(
  UntaxedCategory.UNTAXED_CATEGORY_OUT_OF_SCOPE,
  'The importer pays the VAT at customs',
);
const REVERSE_CHARGE_TREATMENT: TaxTreatment = buildUntaxedTreatment(
  UntaxedCategory.UNTAXED_CATEGORY_REVERSE_CHARGE,
  'Reverse charge',
  'VATEX-EU-AE',
);

/** What leaves from the territory, wherever it goes. */
const VAT_TAX: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_CHARGE,
  name: 'IVA',
  place: TaxPlace.TAX_PLACE_ORIGIN,
  relations: [],
  rules: [
    SHIPPING_FOLLOWS_ITEMS_RULE,
    {
      classNames: [],
      conditions: [GOODS_ARE_DELIVERED, DESTINATION_IS_OUTSIDE_EU],
      name: 'Export',
      requirementNames: [],
      treatment: buildUntaxedTreatment(
        UntaxedCategory.UNTAXED_CATEGORY_EXPORT,
        'Export, article 21 of Ley 37/1992',
        'VATEX-EU-G',
      ),
    },
    {
      classNames: [],
      conditions: [NOTHING_MOVES, DESTINATION_IS_OUTSIDE_EU],
      name: 'Digital supply outside the European Union',
      requirementNames: [],
      treatment: buildUntaxedTreatment(
        UntaxedCategory.UNTAXED_CATEGORY_OUT_OF_SCOPE,
        'Supplied outside the VAT territory',
        'VATEX-EU-O',
      ),
    },
    {
      classNames: [],
      conditions: [
        GOODS_ARE_DELIVERED,
        DESTINATION_IS_IN_EU,
        DESTINATION_IS_OUTSIDE_SPANISH_VAT,
        BUYER_IS_BUSINESS,
      ],
      name: 'Intra-Community supply',
      requirementNames: [EU_VAT_NUMBER_REQUIREMENT_NAME],
      treatment: buildUntaxedTreatment(
        UntaxedCategory.UNTAXED_CATEGORY_INTRA_COMMUNITY,
        'Intra-Community supply, article 25 of Ley 37/1992',
        'VATEX-EU-IC',
      ),
    },
    {
      classNames: [],
      conditions: [
        NOTHING_MOVES,
        DESTINATION_IS_IN_EU,
        DESTINATION_IS_OUTSIDE_SPANISH_VAT,
        BUYER_IS_BUSINESS,
      ],
      name: 'Digital supply to a business of another country',
      requirementNames: [EU_VAT_NUMBER_REQUIREMENT_NAME],
      treatment: REVERSE_CHARGE_TREATMENT,
    },
    ...VAT_RATE_RULES,
  ],
  zoneName: SPANISH_VAT_ZONE_NAME,
};

/** What the store charges on what arrives from outside the territory. */
const VAT_FROM_ABROAD_TAX: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_CHARGE,
  name: 'IVA on sales from abroad',
  place: TaxPlace.TAX_PLACE_DESTINATION,
  relations: [],
  rules: [
    SHIPPING_FOLLOWS_ITEMS_RULE,
    {
      classNames: EXCISE_CLASS_NAMES,
      conditions: [GOODS_ARE_DELIVERED, ORIGIN_IS_OUTSIDE_EU],
      name: 'Import of alcohol or tobacco',
      requirementNames: [],
      treatment: PAID_AT_CUSTOMS_TREATMENT,
    },
    {
      classNames: [],
      conditions: [
        GOODS_ARE_DELIVERED,
        ORIGIN_IS_OUTSIDE_EU,
        ORDER_IS_ABOVE_150_EUROS,
      ],
      name: 'Import above €150',
      requirementNames: [],
      treatment: PAID_AT_CUSTOMS_TREATMENT,
    },
    {
      classNames: [],
      conditions: [
        GOODS_ARE_DELIVERED,
        ORIGIN_IS_OUTSIDE_EU,
        BUYER_IS_BUSINESS,
      ],
      name: 'Import by a business',
      requirementNames: [],
      treatment: PAID_AT_CUSTOMS_TREATMENT,
    },
    {
      classNames: [],
      conditions: [
        GOODS_ARE_DELIVERED,
        ORIGIN_IS_IN_EU,
        ORIGIN_IS_OUTSIDE_SPANISH_VAT,
        BUYER_IS_BUSINESS,
      ],
      name: 'Intra-Community acquisition',
      requirementNames: [EU_VAT_NUMBER_REQUIREMENT_NAME],
      treatment: REVERSE_CHARGE_TREATMENT,
    },
    {
      classNames: [],
      conditions: [
        NOTHING_MOVES,
        ORIGIN_IS_OUTSIDE_SPANISH_VAT,
        BUYER_IS_BUSINESS,
      ],
      name: 'Digital supply to a business from abroad',
      requirementNames: [],
      treatment: REVERSE_CHARGE_TREATMENT,
    },
    ...addTaxConditions(VAT_RATE_RULES, [ORIGIN_IS_OUTSIDE_SPANISH_VAT]),
  ],
  zoneName: SPANISH_VAT_ZONE_NAME,
};

/** What the importer pays at customs, when the store does not charge it. */
const IMPORT_VAT_TAX: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_REPORT,
  name: 'Import IVA',
  place: TaxPlace.TAX_PLACE_DESTINATION,
  relations: [],
  rules: [
    SHIPPING_FOLLOWS_ITEMS_RULE,
    ...addTaxConditions(
      [
        buildRateRule({
          classNames: EXCISE_CLASS_NAMES,
          description: 'alcohol and tobacco',
          percentage: 21,
        }),
        ...addTaxConditions(VAT_RATE_RULES, [BUYER_IS_BUSINESS]),
        {
          classNames: [],
          conditions: [ORDER_IS_UP_TO_150_EUROS],
          name: 'Up to €150',
          requirementNames: [],
          treatment: buildUntaxedTreatment(
            UntaxedCategory.UNTAXED_CATEGORY_OUT_OF_SCOPE,
            'The store charges the VAT instead of customs',
          ),
        },
        ...VAT_RATE_RULES,
      ],
      [GOODS_ARE_DELIVERED, ORIGIN_IS_OUTSIDE_EU],
    ),
  ],
  zoneName: SPANISH_VAT_ZONE_NAME,
};

/** Ley 37/1992, article 161. */
const EQUIVALENCE_SURCHARGE_TAX: SeedTax = {
  effect: TaxEffect.TAX_EFFECT_CHARGE,
  name: 'Recargo de equivalencia',
  place: TaxPlace.TAX_PLACE_DESTINATION,
  relations: [],
  rules: [
    SHIPPING_FOLLOWS_ITEMS_RULE,
    ...addTaxConditions(
      [
        {
          classNames: [SPANISH_TAX_CLASS_NAMES.cars],
          conditions: [],
          name: 'Cars are outside the scheme',
          requirementNames: [SURCHARGE_REQUIREMENT_NAME],
          treatment: buildUntaxedTreatment(
            UntaxedCategory.UNTAXED_CATEGORY_OUT_OF_SCOPE,
            'Cars are outside the equivalence surcharge scheme',
          ),
        },
        buildRateRule({
          classNames: [SPANISH_TAX_CLASS_NAMES.cigarettes],
          description: 'tobacco',
          percentage: 1.75,
          requirementNames: [SURCHARGE_REQUIREMENT_NAME],
        }),
        buildRateRule({
          classNames: SUPER_REDUCED_CLASS_NAMES,
          description: 'goods taxed at 4%',
          percentage: 0.5,
          requirementNames: [SURCHARGE_REQUIREMENT_NAME],
        }),
        buildRateRule({
          classNames: REDUCED_CLASS_NAMES,
          description: 'goods taxed at 10%',
          percentage: 1.4,
          requirementNames: [SURCHARGE_REQUIREMENT_NAME],
        }),
        buildRateRule({
          description: 'goods taxed at 21%',
          percentage: 5.2,
          requirementNames: [SURCHARGE_REQUIREMENT_NAME],
        }),
      ],
      [ORIGIN_IS_IN_SPANISH_VAT, BUYER_IS_BUSINESS],
    ),
  ],
  zoneName: SPANISH_VAT_ZONE_NAME,
};

export const SPANISH_VAT_TAXES: readonly SeedTax[] = [
  VAT_TAX,
  VAT_FROM_ABROAD_TAX,
  IMPORT_VAT_TAX,
  EQUIVALENCE_SURCHARGE_TAX,
];
