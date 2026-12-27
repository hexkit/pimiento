import { type TaxConditionType } from './TaxConditionType.js';
import { type TaxPlace } from './TaxPlace.js';
import { type TaxPlaceLevel } from './TaxPlaceLevel.js';

export interface TaxSamePlaceCondition {
  firstPlace: TaxPlace;
  isNegated: boolean;
  level: TaxPlaceLevel;
  secondPlace: TaxPlace;
  type: TaxConditionType.samePlace;
}
