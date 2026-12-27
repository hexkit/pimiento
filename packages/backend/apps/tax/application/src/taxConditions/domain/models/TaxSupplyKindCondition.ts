import { type TaxConditionType } from './TaxConditionType.js';
import { type TaxSupplyKind } from './TaxSupplyKind.js';

export interface TaxSupplyKindCondition {
  supplyKinds: readonly TaxSupplyKind[];
  type: TaxConditionType.supplyKind;
}
