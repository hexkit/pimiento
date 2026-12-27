import { type TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type TaxAddressField } from '../../../taxZones/domain/models/TaxAddressField.js';
import { type UnknownTaxFactType } from './UnknownTaxFactType.js';

export interface UnknownTaxAddressField {
  field: TaxAddressField;
  place: TaxPlace;
  type: UnknownTaxFactType.addressField;
}
