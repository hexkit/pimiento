import { type EffectiveTaxClass } from '../../domain/models/EffectiveTaxClass.js';
import { type ProductCategoryWithAncestors } from '../../domain/models/ProductCategoryWithAncestors.js';
import { ProductCategoryFixtures } from './ProductCategoryFixtures.js';

const EFFECTIVE_TAX_CLASS: EffectiveTaxClass = {
  productCategoryId: ProductCategoryFixtures.any.id,
  taxClassId: 'c1000000-0000-4000-8000-000000000001',
};

export class ProductCategoryWithAncestorsFixtures {
  public static get any(): ProductCategoryWithAncestors {
    return {
      ...ProductCategoryFixtures.any,
      ancestors: [],
      effectiveTaxClass: EFFECTIVE_TAX_CLASS,
    };
  }

  public static get withInheritedTaxClass(): ProductCategoryWithAncestors {
    return {
      ...ProductCategoryFixtures.withParentCategoryId,
      ancestors: [
        {
          id: ProductCategoryFixtures.any.id,
          name: ProductCategoryFixtures.any.name,
        },
      ],
      effectiveTaxClass: EFFECTIVE_TAX_CLASS,
    };
  }
}
