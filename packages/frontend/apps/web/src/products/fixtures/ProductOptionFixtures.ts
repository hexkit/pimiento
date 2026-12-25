import {
  type ProductOption,
  type ProductOptionPage,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';

export class ProductOptionFixtures {
  public static get any(): ProductOption {
    const fixture: ProductOption = {
      id: 'b18f5071-9da4-4526-90d1-5c6d7e8f9001',
      isExclusive: false,
      storeId: StoreFixtures.any.id,
      title: 'Color',
      values: [
        { id: 'c2906182-aeb5-4637-81e2-6d7e8f900112', value: 'Red' },
        { id: 'd3a17293-bfc6-4748-92f3-7e8f90011223', value: 'Blue' },
      ],
    };

    return fixture;
  }

  public static get anyPage(): ProductOptionPage {
    const fixture: ProductOptionPage = {
      items: [ProductOptionFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get withIsExclusiveTrue(): ProductOption {
    const fixture: ProductOption = {
      id: 'e4b283a4-c0d7-4859-a304-8f9001122334',
      isExclusive: true,
      storeId: StoreFixtures.any.id,
      title: 'Engraving',
      values: [
        { id: 'f5c394b5-d1e8-496a-b415-900112233445', value: 'Initials' },
      ],
    };

    return fixture;
  }

  public static get withTitleSize(): ProductOption {
    const fixture: ProductOption = {
      id: '06d4a5c6-e2f9-4a7b-8526-011223344556',
      isExclusive: false,
      storeId: StoreFixtures.any.id,
      title: 'Size',
      values: [
        { id: '17e5b6d7-f30a-4b8c-9637-122334455667', value: 'Small' },
        { id: '28f6c7e8-041b-4c9d-a748-233445566778', value: 'Large' },
      ],
    };

    return fixture;
  }
}
