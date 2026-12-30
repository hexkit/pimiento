import { type ProductRelationKind } from '../models/ProductRelation.ts';

export const productRelationNouns: Readonly<
  Record<ProductRelationKind, { plural: string; singular: string }>
> = {
  category: { plural: 'categories', singular: 'category' },
  tag: { plural: 'tags', singular: 'tag' },
};
