import { type TaxRelation } from '../models/TaxRelation.js';
import { TaxRelationKind } from '../models/TaxRelationKind.js';

export class TaxRelationFixtures {
  public static get any(): TaxRelation {
    return {
      conditions: [],
      kind: TaxRelationKind.baseIncludes,
      relatedTaxId: 'b1000000-0000-4000-8000-000000000002',
    };
  }
}
