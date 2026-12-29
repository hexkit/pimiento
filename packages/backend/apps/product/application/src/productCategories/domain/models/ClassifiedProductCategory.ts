import { type EffectiveTaxClass } from './EffectiveTaxClass.js';
import { type ProductCategory } from './ProductCategory.js';

export interface ClassifiedProductCategory extends ProductCategory {
  effectiveTaxClass: EffectiveTaxClass | null;
}
