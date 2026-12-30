import { ProductCategoryWithAncestorsFixtures } from '../../../productCategories/application/fixtures/ProductCategoryWithAncestorsFixtures.js';
import { type ClassifiedProduct } from '../../domain/models/ClassifiedProduct.js';
import { ProductFixtures } from './ProductFixtures.js';

export class ClassifiedProductFixtures {
  public static get any(): ClassifiedProduct {
    return {
      ...ProductFixtures.any,
      effectiveTaxClass:
        ProductCategoryWithAncestorsFixtures.any.effectiveTaxClass,
    };
  }

  public static get withRequiredFieldsOnly(): ClassifiedProduct {
    return {
      ...ProductFixtures.withRequiredFieldsOnly,
      effectiveTaxClass: null,
    };
  }
}
