import { type ItemPage } from '../../common/models/ItemPage.ts';

/** A category or a tag, as a list of a product shows it. */
export interface ProductRelation {
  id: string;
  label: string;
}

export type ProductRelationKind = 'category' | 'tag';

export type ProductRelationPage = ItemPage<ProductRelation>;
