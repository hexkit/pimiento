import { type ItemPage } from '../../common/models/ItemPage.ts';
import { type ProductRelation } from './ProductRelation.ts';

export interface ParentCategoryChoice extends ProductRelation {
  /** False for the category itself and for the categories below it. */
  isPossibleParent: boolean;
}

export type ParentCategoryChoicePage = ItemPage<ParentCategoryChoice>;
