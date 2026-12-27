import { type TaxCondition } from '../../../taxConditions/domain/models/TaxCondition.js';
import { type TaxRelationKind } from './TaxRelationKind.js';

export interface TaxRelation {
  conditions: readonly TaxCondition[];
  kind: TaxRelationKind;
  relatedTaxId: string;
}
