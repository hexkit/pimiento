import {
  type Tax,
  TaxBuyerKind,
  TaxConditionType,
  TaxEffect,
  TaxPlace,
  TaxRelationKind,
  TaxRoundingLevel,
  TaxRoundingMode,
  TaxScope,
  type TaxToCreate,
} from '@pimiento/backend-tax-application';
import {
  type CreateTax,
  TaxBuyerKind as TaxBuyerKindMessage,
  TaxEffect as TaxEffectMessage,
  type Tax as TaxMessage,
  TaxPlace as TaxPlaceMessage,
  TaxRelationKind as TaxRelationKindMessage,
  TaxRoundingLevel as TaxRoundingLevelMessage,
  TaxRoundingMode as TaxRoundingModeMessage,
  TaxScope as TaxScopeMessage,
} from '@pimiento/backend-tax-grpc';

export class TaxGrpcFixtures {
  public static get tax(): Tax {
    return {
      ...TaxGrpcFixtures.taxToCreate,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c4000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxMessage(): TaxMessage {
    return {
      ...TaxGrpcFixtures.createTax,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c4000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxToCreate(): TaxToCreate {
    return {
      effect: TaxEffect.charge,
      isNeverIncluded: true,
      name: 'IVA',
      place: TaxPlace.destination,
      relations: [
        {
          conditions: [
            {
              buyerKind: TaxBuyerKind.business,
              type: TaxConditionType.buyerKind,
            },
          ],
          kind: TaxRelationKind.baseIs,
          relatedTaxId: 'c9000000-0000-4000-8000-000000000001',
        },
      ],
      rounding: { level: TaxRoundingLevel.order, mode: TaxRoundingMode.halfUp },
      scope: TaxScope.line,
      taxZoneId: 'c2000000-0000-4000-8000-000000000001',
    };
  }

  public static get createTax(): CreateTax {
    return {
      effect: TaxEffectMessage.TAX_EFFECT_CHARGE,
      name: 'IVA',
      neverIncluded: true,
      place: TaxPlaceMessage.TAX_PLACE_DESTINATION,
      relations: [
        {
          conditions: [
            {
              condition: {
                $case: 'buyerKind',
                buyerKind: {
                  kind: TaxBuyerKindMessage.TAX_BUYER_KIND_BUSINESS,
                },
              },
            },
          ],
          kind: TaxRelationKindMessage.TAX_RELATION_KIND_BASE_IS,
          relatedTaxId: 'c9000000-0000-4000-8000-000000000001',
        },
      ],
      rounding: {
        level: TaxRoundingLevelMessage.TAX_ROUNDING_LEVEL_ORDER,
        mode: TaxRoundingModeMessage.TAX_ROUNDING_MODE_HALF_UP,
      },
      scope: TaxScopeMessage.TAX_SCOPE_LINE,
      taxZoneId: 'c2000000-0000-4000-8000-000000000001',
    };
  }
}
