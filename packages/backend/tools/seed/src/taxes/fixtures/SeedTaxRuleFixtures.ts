import { TaxBuyerKind, TaxPlace } from '@pimiento/backend-tax-grpc';

import { type SeedTaxRule } from '../models/SeedTaxRule.js';

export class SeedTaxRuleFixtures {
  public static get any(): SeedTaxRule {
    const fixture: SeedTaxRule = {
      classNames: [],
      conditions: [],
      name: 'Shipping',
      requirementNames: [],
      treatment: { treatment: { $case: 'followItems', followItems: {} } },
    };

    return fixture;
  }

  public static get withReferences(): SeedTaxRule {
    const fixture: SeedTaxRule = {
      ...SeedTaxRuleFixtures.any,
      classNames: ['Books'],
      conditions: [
        {
          isInZone: true,
          place: TaxPlace.TAX_PLACE_ORIGIN,
          zoneName: 'Mainland',
        },
        {
          condition: {
            $case: 'buyerKind',
            buyerKind: { kind: TaxBuyerKind.TAX_BUYER_KIND_BUSINESS },
          },
        },
      ],
      name: 'Books',
      requirementNames: ['Valid VAT number'],
    };

    return fixture;
  }
}
