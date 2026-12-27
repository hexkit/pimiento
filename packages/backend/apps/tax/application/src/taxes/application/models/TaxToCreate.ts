import { type TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type TaxEffect } from '../../domain/models/TaxEffect.js';
import { type TaxRelation } from '../../domain/models/TaxRelation.js';
import { type TaxRounding } from '../../domain/models/TaxRounding.js';
import { type TaxScope } from '../../domain/models/TaxScope.js';

export interface TaxToCreate {
  effect: TaxEffect;
  isNeverIncluded: boolean;
  name: string;
  place: TaxPlace;
  relations: readonly TaxRelation[];
  rounding: TaxRounding;
  scope: TaxScope;
  taxZoneId: string;
}
