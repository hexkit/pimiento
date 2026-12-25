import {
  type ProductTag,
  type ProductTagPage,
  type ProductType,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';

export class ProductTermFixtures {
  public static get anyTag(): ProductTag {
    const fixture: ProductTag = {
      id: '6c3a0b2c-485f-40d1-ab8c-6778899aabbc',
      storeId: StoreFixtures.any.id,
      value: 'Winter',
    };

    return fixture;
  }

  public static get anyTagPage(): ProductTagPage {
    const fixture: ProductTagPage = {
      items: [ProductTermFixtures.anyTag],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get anyType(): ProductType {
    const fixture: ProductType = {
      id: '7d4b1c3d-5960-41e2-bc9d-78899aabbccd',
      storeId: StoreFixtures.any.id,
      value: 'Garment',
    };

    return fixture;
  }
}
