import { type FollowItemsTreatment } from '../models/FollowItemsTreatment.js';
import { type TaxedTreatment } from '../models/TaxedTreatment.js';
import { TaxTreatmentType } from '../models/TaxTreatmentType.js';
import { UntaxedCategory } from '../models/UntaxedCategory.js';
import { type UntaxedTreatment } from '../models/UntaxedTreatment.js';
import { TaxFormulaFixtures } from './TaxFormulaFixtures.js';

export class TaxTreatmentFixtures {
  public static get withTypeFollowItems(): FollowItemsTreatment {
    return { type: TaxTreatmentType.followItems };
  }

  public static get withTypeTaxed(): TaxedTreatment {
    return {
      formula: TaxFormulaFixtures.withTypePercentage,
      type: TaxTreatmentType.taxed,
    };
  }

  public static get withTypeTaxedAndOrderFee(): TaxedTreatment {
    return {
      formula: TaxFormulaFixtures.withTypeOrderFee,
      type: TaxTreatmentType.taxed,
    };
  }

  public static get withTypeUntaxed(): UntaxedTreatment {
    return {
      category: UntaxedCategory.intraCommunity,
      reason: null,
      reasonCode: 'VATEX-EU-IC',
      type: TaxTreatmentType.untaxed,
    };
  }
}
