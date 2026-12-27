import { type TaxConditionType } from './TaxConditionType.js';
import { type TaxPlace } from './TaxPlace.js';

export interface TaxPlaceCondition {
  isNegated: boolean;
  place: TaxPlace;
  taxZoneIds: readonly string[];
  type: TaxConditionType.place;
}
