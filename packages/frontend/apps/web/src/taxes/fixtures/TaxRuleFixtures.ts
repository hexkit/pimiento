import { type TaxRule, type TaxRulePage } from '@pimiento/backend-http';

import { TaxClassFixtures } from './TaxClassFixtures.ts';
import { TaxConditionFixtures } from './TaxConditionFixtures.ts';
import { TaxFixtures } from './TaxFixtures.ts';
import { TaxRequirementFixtures } from './TaxRequirementFixtures.ts';
import { TaxTreatmentFixtures } from './TaxTreatmentFixtures.ts';

export class TaxRuleFixtures {
  public static get any(): TaxRule {
    const fixture: TaxRule = {
      id: '816a3fa7-be52-4fc3-8a76-5c0d1e2f3a06',
      match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
      name: 'Reduced rate',
      rank: 30,
      storeId: TaxFixtures.any.storeId,
      taxId: TaxFixtures.any.id,
      treatment: TaxTreatmentFixtures.percentage,
      validity: { from: null, to: null },
    };

    return fixture;
  }

  public static get anyPage(): TaxRulePage {
    const fixture: TaxRulePage = {
      items: [TaxRuleFixtures.any],
      page: 1,
      pageSize: 50,
    };

    return fixture;
  }

  public static get withEveryMatch(): TaxRule {
    const fixture: TaxRule = {
      ...TaxRuleFixtures.any,
      match: {
        conditions: [TaxConditionFixtures.buyerKind],
        taxClassIds: [TaxClassFixtures.any.id],
        taxRequirementIds: [TaxRequirementFixtures.any.id],
      },
      validity: { from: '2027-01-01', to: '2028-01-01' },
    };

    return fixture;
  }
}
