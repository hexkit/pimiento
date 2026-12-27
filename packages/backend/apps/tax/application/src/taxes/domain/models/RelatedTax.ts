import { type TaxRelation } from './TaxRelation.js';

export interface RelatedTax {
  readonly id: string;
  readonly relations: readonly Pick<TaxRelation, 'relatedTaxId'>[];
}
