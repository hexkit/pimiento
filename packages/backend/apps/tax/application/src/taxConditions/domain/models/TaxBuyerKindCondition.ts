import { type TaxBuyerKind } from './TaxBuyerKind.js';
import { type TaxConditionType } from './TaxConditionType.js';

export interface TaxBuyerKindCondition {
  buyerKind: TaxBuyerKind;
  type: TaxConditionType.buyerKind;
}
