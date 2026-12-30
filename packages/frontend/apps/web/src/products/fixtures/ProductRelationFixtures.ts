import {
  type ProductRelation,
  type ProductRelationPage,
} from '../models/ProductRelation.ts';
import { ProductCategoryFixtures } from './ProductCategoryFixtures.ts';
import { ProductTermFixtures } from './ProductTermFixtures.ts';

export class ProductRelationFixtures {
  public static get anyCategory(): ProductRelation {
    const fixture: ProductRelation = {
      id: ProductCategoryFixtures.any.id,
      label: 'Clothing',
    };

    return fixture;
  }

  public static get anyCategoryPage(): ProductRelationPage {
    const fixture: ProductRelationPage = {
      items: [ProductRelationFixtures.anyCategory],
      page: 1,
      pageSize: 10,
    };

    return fixture;
  }

  public static get anyTag(): ProductRelation {
    const fixture: ProductRelation = {
      id: ProductTermFixtures.anyTag.id,
      label: ProductTermFixtures.anyTag.value,
    };

    return fixture;
  }

  public static get anyTagPage(): ProductRelationPage {
    const fixture: ProductRelationPage = {
      items: [ProductRelationFixtures.anyTag],
      page: 1,
      pageSize: 10,
    };

    return fixture;
  }

  public static get withParentCategory(): ProductRelation {
    const fixture: ProductRelation = {
      id: ProductCategoryFixtures.withParentCategoryIdAny.id,
      label: 'Clothing / Sweaters',
    };

    return fixture;
  }
}
