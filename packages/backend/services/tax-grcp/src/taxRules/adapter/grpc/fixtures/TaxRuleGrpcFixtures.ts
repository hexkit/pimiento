import {
  TaxBuyerKind,
  TaxConditionType,
  type TaxRule,
  type TaxRuleToCreate,
  TaxTreatmentType,
  UntaxedCategory,
} from '@pimiento/backend-tax-application';
import {
  type CreateTaxRule,
  TaxBuyerKind as TaxBuyerKindMessage,
  type TaxRule as TaxRuleMessage,
  UntaxedCategory as UntaxedCategoryMessage,
} from '@pimiento/backend-tax-grpc';

export class TaxRuleGrpcFixtures {
  public static get taxRule(): TaxRule {
    return {
      ...TaxRuleGrpcFixtures.taxRuleToCreate,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c5000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxRuleMessage(): TaxRuleMessage {
    return {
      ...TaxRuleGrpcFixtures.createTaxRule,
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'c5000000-0000-4000-8000-000000000001',
      storeId: '0a000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-27T00:00:00.000Z'),
    };
  }

  public static get taxRuleToCreate(): TaxRuleToCreate {
    return {
      match: {
        conditions: [
          {
            buyerKind: TaxBuyerKind.business,
            type: TaxConditionType.buyerKind,
          },
        ],
        taxClassIds: ['c1000000-0000-4000-8000-000000000001'],
        taxRequirementIds: ['c3000000-0000-4000-8000-000000000001'],
      },
      name: 'Adapted vehicles',
      rank: 10,
      taxId: 'c4000000-0000-4000-8000-000000000001',
      treatment: {
        category: UntaxedCategory.exempt,
        reason: 'Exempt',
        reasonCode: 'VATEX',
        type: TaxTreatmentType.untaxed,
      },
      validity: { from: '2026-01-01', to: '2027-01-01' },
    };
  }

  public static get createTaxRule(): CreateTaxRule {
    return {
      match: {
        conditions: [
          {
            condition: {
              $case: 'buyerKind',
              buyerKind: { kind: TaxBuyerKindMessage.TAX_BUYER_KIND_BUSINESS },
            },
          },
        ],
        taxClassIds: ['c1000000-0000-4000-8000-000000000001'],
        taxRequirementIds: ['c3000000-0000-4000-8000-000000000001'],
      },
      name: 'Adapted vehicles',
      rank: 10,
      taxId: 'c4000000-0000-4000-8000-000000000001',
      treatment: {
        treatment: {
          $case: 'untaxed',
          untaxed: {
            category: UntaxedCategoryMessage.UNTAXED_CATEGORY_EXEMPT,
            reason: 'Exempt',
            reasonCode: 'VATEX',
          },
        },
      },
      validity: { from: '2026-01-01', to: '2027-01-01' },
    };
  }
}
