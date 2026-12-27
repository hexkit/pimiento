import { TaxBracketMode } from '../models/TaxBracketMode.js';
import { TaxFormulaType } from '../models/TaxFormulaType.js';
import { type TaxOrderFeeFormula } from '../models/TaxOrderFeeFormula.js';
import { type TaxPercentageFormula } from '../models/TaxPercentageFormula.js';
import { TaxRateType } from '../models/TaxRateType.js';
import { type TaxUnitFormula } from '../models/TaxUnitFormula.js';

export class TaxFormulaFixtures {
  public static get withTypeOrderFee(): TaxOrderFeeFormula {
    return {
      amount: { decimals: 2, value: 31n },
      currencyCode: 'usd',
      type: TaxFormulaType.orderFee,
    };
  }

  public static get withTypePercentage(): TaxPercentageFormula {
    return {
      baseMultiplier: null,
      deductionAttributeKey: null,
      rate: { rate: { decimals: 2, value: 21n }, type: TaxRateType.flat },
      rateIncludesItself: false,
      type: TaxFormulaType.percentage,
    };
  }

  public static get withTypePercentageAndBrackets(): TaxPercentageFormula {
    return {
      ...TaxFormulaFixtures.withTypePercentage,
      baseMultiplier: { decimals: 1, value: 5n },
      deductionAttributeKey: 'purchase_cost',
      rate: {
        brackets: [
          {
            from: { decimals: 0, value: 0n },
            rate: { decimals: 0, value: 0n },
          },
          {
            from: { decimals: 0, value: 110n },
            rate: { decimals: 2, value: 4n },
          },
        ],
        currencyCode: 'usd',
        mode: TaxBracketMode.whole,
        type: TaxRateType.brackets,
      },
    };
  }

  public static get withTypeUnit(): TaxUnitFormula {
    return {
      amount: { decimals: 4, value: 95896n },
      currencyCode: 'eur',
      type: TaxFormulaType.unit,
      unitsAttributeKey: 'alcohol_litres',
    };
  }
}
