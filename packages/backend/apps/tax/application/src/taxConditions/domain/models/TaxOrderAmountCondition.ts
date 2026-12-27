import { type TaxConditionType } from './TaxConditionType.js';
import { type TaxNumberRange } from './TaxNumberRange.js';

export interface TaxOrderAmountCondition {
  currencyCode: string;
  range: TaxNumberRange;
  type: TaxConditionType.orderAmount;
}
