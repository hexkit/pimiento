import { type EffectiveTaxClass } from '../../../productCategories/domain/models/EffectiveTaxClass.js';
import { type Product } from './Product.js';

export interface ClassifiedProduct extends Product {
  effectiveTaxClass: EffectiveTaxClass | null;
}
