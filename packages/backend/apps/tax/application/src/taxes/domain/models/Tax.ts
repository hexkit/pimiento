import { type TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type TaxEffect } from './TaxEffect.js';
import { type TaxRelation } from './TaxRelation.js';
import { type TaxRounding } from './TaxRounding.js';
import { type TaxScope } from './TaxScope.js';

export interface Tax {
  createdAt: Date;
  effect: TaxEffect;
  id: string;
  isNeverIncluded: boolean;
  name: string;
  place: TaxPlace;
  relations: readonly TaxRelation[];
  rounding: TaxRounding;
  scope: TaxScope;
  storeId: string;
  taxZoneId: string;
  updatedAt: Date;
}
