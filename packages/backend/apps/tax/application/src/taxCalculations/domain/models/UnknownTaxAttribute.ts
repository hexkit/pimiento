import { type TaxAttributeSubject } from '../../../taxConditions/domain/models/TaxAttributeSubject.js';
import { type UnknownTaxFactType } from './UnknownTaxFactType.js';

export interface UnknownTaxAttribute {
  key: string;
  /** Null for an attribute of the buyer. */
  lineId: string | null;
  subject: TaxAttributeSubject;
  type: UnknownTaxFactType.attribute;
}
