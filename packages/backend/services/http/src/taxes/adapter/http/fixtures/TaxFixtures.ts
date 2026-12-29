import {
  type Tax as HttpTax,
  type TaxRequirement as HttpTaxRequirement,
  type TaxRule as HttpTaxRule,
  type TaxZone as HttpTaxZone,
  type TaxCreation,
  type TaxRequirementCreation,
  type TaxRuleCreation,
  type TaxZoneCreation,
} from '@pimiento/backend-http';
import {
  type Tax,
  TaxBuyerKind,
  type TaxClass,
  TaxEffect,
  TaxPlace,
  TaxRelationKind,
  type TaxRequirement,
  TaxRequirementActor,
  TaxRequirementScope,
  TaxRoundingLevel,
  TaxRoundingMode,
  type TaxRule,
  TaxScope,
  type TaxZone,
  TaxZoneAreaEffect,
} from '@pimiento/backend-tax-grpc';

const STORE_ID: string = '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b';
const TAX_CLASS_ID: string = 'c1000000-0000-4000-8000-000000000001';
const TAX_ID: string = 'c4000000-0000-4000-8000-000000000001';
const TAX_REQUIREMENT_ID: string = 'c3000000-0000-4000-8000-000000000001';
const TAX_ZONE_ID: string = 'c2000000-0000-4000-8000-000000000001';

export class TaxFixtures {
  public static get anyHttpTax(): HttpTax & Required<TaxCreation> {
    return {
      effect: 'withhold',
      id: TAX_ID,
      isNeverIncluded: true,
      name: 'VAT',
      place: 'destination',
      relations: [
        {
          conditions: [{ buyerKind: 'business', type: 'buyer-kind' }],
          kind: 'base-includes',
          relatedTaxId: 'c4000000-0000-4000-8000-000000000002',
        },
      ],
      rounding: { level: 'order', mode: 'half-even' },
      scope: 'line',
      storeId: STORE_ID,
      taxZoneId: TAX_ZONE_ID,
    };
  }

  public static get anyHttpTaxRequirement(): HttpTaxRequirement &
    Required<TaxRequirementCreation> {
    return {
      id: TAX_REQUIREMENT_ID,
      name: 'Valid VAT number',
      scope: 'order',
      steps: [
        { actor: 'buyer', instructions: 'Send it by email', name: 'Send it' },
        { actor: 'store', instructions: null, name: 'Check it' },
      ],
      storeId: STORE_ID,
    };
  }

  public static get anyHttpTaxRule(): HttpTaxRule & Required<TaxRuleCreation> {
    return {
      id: 'c5000000-0000-4000-8000-000000000001',
      match: {
        conditions: [{ buyerKind: 'business', type: 'buyer-kind' }],
        taxClassIds: [TAX_CLASS_ID],
        taxRequirementIds: [TAX_REQUIREMENT_ID],
      },
      name: 'Books',
      rank: 10,
      storeId: STORE_ID,
      taxId: TAX_ID,
      treatment: { type: 'follow-items' },
      validity: { from: '2027-01-01', to: null },
    };
  }

  public static get anyHttpTaxZone(): HttpTaxZone & Required<TaxZoneCreation> {
    return {
      areas: [
        {
          city: null,
          countryCode: 'ES',
          effect: 'include',
          postalCode: null,
          provinceCode: null,
        },
        {
          city: 'La Laguna',
          countryCode: 'ES',
          effect: 'exclude',
          postalCode: { type: 'exact', value: '38201' },
          provinceCode: 'TF',
        },
        {
          city: null,
          countryCode: 'ES',
          effect: 'exclude',
          postalCode: { type: 'prefix', value: '35' },
          provinceCode: null,
        },
        {
          city: null,
          countryCode: 'ES',
          effect: 'exclude',
          postalCode: { from: '38000', to: '38999', type: 'range' },
          provinceCode: null,
        },
      ],
      id: TAX_ZONE_ID,
      name: 'Spain',
      storeId: STORE_ID,
    };
  }

  public static get anyTax(): Tax {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      effect: TaxEffect.TAX_EFFECT_WITHHOLD,
      id: TAX_ID,
      name: 'VAT',
      neverIncluded: true,
      place: TaxPlace.TAX_PLACE_DESTINATION,
      relations: [
        {
          conditions: [
            {
              condition: {
                $case: 'buyerKind',
                buyerKind: { kind: TaxBuyerKind.TAX_BUYER_KIND_BUSINESS },
              },
            },
          ],
          kind: TaxRelationKind.TAX_RELATION_KIND_BASE_INCLUDES,
          relatedTaxId: 'c4000000-0000-4000-8000-000000000002',
        },
      ],
      rounding: {
        level: TaxRoundingLevel.TAX_ROUNDING_LEVEL_ORDER,
        mode: TaxRoundingMode.TAX_ROUNDING_MODE_HALF_EVEN,
      },
      scope: TaxScope.TAX_SCOPE_LINE,
      storeId: STORE_ID,
      taxZoneId: TAX_ZONE_ID,
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get anyTaxClass(): TaxClass {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: TAX_CLASS_ID,
      name: 'Books',
      storeId: STORE_ID,
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get anyTaxRequirement(): TaxRequirement {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: TAX_REQUIREMENT_ID,
      name: 'Valid VAT number',
      scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_ORDER,
      steps: [
        {
          actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_BUYER,
          instructions: 'Send it by email',
          name: 'Send it',
        },
        {
          actor: TaxRequirementActor.TAX_REQUIREMENT_ACTOR_STORE,
          instructions: undefined,
          name: 'Check it',
        },
      ],
      storeId: STORE_ID,
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get anyTaxRule(): TaxRule {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c5000000-0000-4000-8000-000000000001',
      match: {
        conditions: [
          {
            condition: {
              $case: 'buyerKind',
              buyerKind: { kind: TaxBuyerKind.TAX_BUYER_KIND_BUSINESS },
            },
          },
        ],
        taxClassIds: [TAX_CLASS_ID],
        taxRequirementIds: [TAX_REQUIREMENT_ID],
      },
      name: 'Books',
      rank: 10,
      storeId: STORE_ID,
      taxId: TAX_ID,
      treatment: { treatment: { $case: 'followItems', followItems: {} } },
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
      validity: { from: '2027-01-01', to: undefined },
    };
  }

  public static get anyTaxZone(): TaxZone {
    return {
      areas: [
        {
          city: undefined,
          countryCode: 'ES',
          effect: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_INCLUDE,
          postalCode: undefined,
          provinceCode: undefined,
        },
        {
          city: 'La Laguna',
          countryCode: 'ES',
          effect: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_EXCLUDE,
          postalCode: { $case: 'postalCodeExact', postalCodeExact: '38201' },
          provinceCode: 'TF',
        },
        {
          city: undefined,
          countryCode: 'ES',
          effect: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_EXCLUDE,
          postalCode: { $case: 'postalCodePrefix', postalCodePrefix: '35' },
          provinceCode: undefined,
        },
        {
          city: undefined,
          countryCode: 'ES',
          effect: TaxZoneAreaEffect.TAX_ZONE_AREA_EFFECT_EXCLUDE,
          postalCode: {
            $case: 'postalCodeRange',
            postalCodeRange: { from: '38000', to: '38999' },
          },
          provinceCode: undefined,
        },
      ],
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: TAX_ZONE_ID,
      name: 'Spain',
      storeId: STORE_ID,
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }
}
