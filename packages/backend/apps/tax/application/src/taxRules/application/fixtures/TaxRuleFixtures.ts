import { TaxConditionFixtures } from '../../../taxConditions/domain/fixtures/TaxConditionFixtures.js';
import { TaxTreatmentFixtures } from '../../domain/fixtures/TaxTreatmentFixtures.js';
import { type TaxRule } from '../../domain/models/TaxRule.js';

export class TaxRuleFixtures {
  public static get another(): TaxRule {
    return {
      ...TaxRuleFixtures.any,
      id: 'e1000000-0000-4000-8000-000000000002',
      match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
      name: 'General',
      rank: 20,
      validity: { from: null, to: null },
    };
  }

  public static get any(): TaxRule {
    return {
      createdAt: new Date('2026-12-26T00:00:00.000Z'),
      id: 'e1000000-0000-4000-8000-000000000001',
      match: {
        conditions: [
          TaxConditionFixtures.withTypePlace,
          TaxConditionFixtures.withTypeOrderAmount,
        ],
        taxClassIds: ['c1000000-0000-4000-8000-000000000001'],
        taxRequirementIds: ['d1000000-0000-4000-8000-000000000001'],
      },
      name: 'Adapted vehicles',
      rank: 10,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      taxId: 'b1000000-0000-4000-8000-000000000001',
      treatment: TaxTreatmentFixtures.withTypeTaxed,
      updatedAt: new Date('2026-12-26T00:00:00.000Z'),
      validity: { from: '2026-08-07', to: '2026-08-10' },
    };
  }
}
