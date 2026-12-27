import { type TaxAttributeCondition } from './TaxAttributeCondition.js';
import { type TaxBuyerKindCondition } from './TaxBuyerKindCondition.js';
import { type TaxOrderAmountCondition } from './TaxOrderAmountCondition.js';
import { type TaxPlaceCondition } from './TaxPlaceCondition.js';
import { type TaxSamePlaceCondition } from './TaxSamePlaceCondition.js';
import { type TaxSupplyKindCondition } from './TaxSupplyKindCondition.js';

export type TaxCondition =
  | TaxAttributeCondition
  | TaxBuyerKindCondition
  | TaxOrderAmountCondition
  | TaxPlaceCondition
  | TaxSamePlaceCondition
  | TaxSupplyKindCondition;
