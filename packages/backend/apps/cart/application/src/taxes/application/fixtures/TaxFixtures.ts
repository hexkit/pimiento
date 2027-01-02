import { type Tax } from '../../domain/models/Tax.js';
import { TaxEffect } from '../../domain/models/TaxEffect.js';
import { type TaxLine } from '../../domain/models/TaxLine.js';

export class TaxFixtures {
  /** The sum of the lines. */
  public static get any(): Tax {
    return {
      amount: { decimals: 2, value: 450n },
      effect: TaxEffect.charge,
      isIncluded: true,
      name: 'IVA',
      rate: { decimals: 2, value: 21n },
      taxableAmount: { decimals: 2, value: 2145n },
      taxId: '00000010-0000-4000-8000-000000000000',
      untaxed: null,
    };
  }

  public static get anyItemLine(): TaxLine {
    return {
      ...TaxFixtures.any,
      amount: { decimals: 2, value: 364n },
      itemId: '00000004-0000-4000-8000-000000000000',
      shippingMethodId: null,
      taxableAmount: { decimals: 2, value: 1736n },
      taxRuleId: '00000011-0000-4000-8000-000000000000',
    };
  }

  public static get anyShippingMethodLine(): TaxLine {
    return {
      ...TaxFixtures.any,
      amount: { decimals: 2, value: 86n },
      itemId: null,
      shippingMethodId: '00000007-0000-4000-8000-000000000000',
      taxableAmount: { decimals: 2, value: 409n },
      taxRuleId: '00000011-0000-4000-8000-000000000000',
    };
  }
}
