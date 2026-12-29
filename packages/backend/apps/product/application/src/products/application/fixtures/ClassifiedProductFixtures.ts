import { ClassifiedProductCategoryFixtures } from '../../../productCategories/application/fixtures/ClassifiedProductCategoryFixtures.js';
import { type ClassifiedProduct } from '../../domain/models/ClassifiedProduct.js';
import { ProductFixtures } from './ProductFixtures.js';

export class ClassifiedProductFixtures {
  public static get any(): ClassifiedProduct {
    return {
      ...ProductFixtures.any,
      effectiveTaxClass:
        ClassifiedProductCategoryFixtures.any.effectiveTaxClass,
    };
  }

  public static get withRequiredFieldsOnly(): ClassifiedProduct {
    return {
      ...ProductFixtures.withRequiredFieldsOnly,
      effectiveTaxClass: null,
    };
  }
}
