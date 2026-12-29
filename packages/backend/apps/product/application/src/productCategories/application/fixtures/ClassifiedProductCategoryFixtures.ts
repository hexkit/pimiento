import { type ClassifiedProductCategory } from '../../domain/models/ClassifiedProductCategory.js';
import { type EffectiveTaxClass } from '../../domain/models/EffectiveTaxClass.js';
import { ProductCategoryFixtures } from './ProductCategoryFixtures.js';

const EFFECTIVE_TAX_CLASS: EffectiveTaxClass = {
  productCategoryId: ProductCategoryFixtures.any.id,
  taxClassId: 'c1000000-0000-4000-8000-000000000001',
};

export class ClassifiedProductCategoryFixtures {
  public static get any(): ClassifiedProductCategory {
    return {
      ...ProductCategoryFixtures.any,
      effectiveTaxClass: EFFECTIVE_TAX_CLASS,
    };
  }

  public static get withInheritedTaxClass(): ClassifiedProductCategory {
    return {
      ...ProductCategoryFixtures.withParentCategoryId,
      effectiveTaxClass: EFFECTIVE_TAX_CLASS,
    };
  }
}
