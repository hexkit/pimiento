import {
  type ProductSearchResult,
  type ProductSearchResultPage,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';
import { defaultSearchCriteria } from '../data/defaultSearchCriteria.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import { SEARCH_PAGE_SIZE } from '../models/searchLimits.ts';

export class SearchFixtures {
  public static get anyCriteria(): SearchCriteria {
    const fixture: SearchCriteria = { ...defaultSearchCriteria };

    return fixture;
  }

  public static get anyPage(): ProductSearchResultPage {
    const fixture: ProductSearchResultPage = {
      hasNextPage: false,
      items: [SearchFixtures.anyProduct],
      page: 1,
      pageSize: SEARCH_PAGE_SIZE,
    };

    return fixture;
  }

  public static get anyProduct(): ProductSearchResult {
    const fixture: ProductSearchResult = {
      description: 'A light shirt',
      handle: 'linen-shirt',
      id: '90000000-0000-4000-8000-000000000001',
      prices: [
        { currencyCode: 'eur', decimals: 2, value: 1999 },
        { currencyCode: 'usd', decimals: 2, value: 2150 },
      ],
      store: StoreFixtures.any,
      subtitle: 'For the summer',
      thumbnail: 'https://cdn.example.com/thumbnail.png',
      title: 'Linen shirt',
    };

    return fixture;
  }

  public static get withEveryFilterCriteria(): SearchCriteria {
    const fixture: SearchCriteria = {
      currencyCode: 'usd',
      maximumPrice: '20',
      minimumPrice: '10.50',
      page: 2,
      sort: 'price-desc',
      storeId: StoreFixtures.any.id,
      text: 'linen shirt',
    };

    return fixture;
  }

  public static get withRequiredFieldsOnlyProduct(): ProductSearchResult {
    const fixture: ProductSearchResult = {
      ...SearchFixtures.anyProduct,
      description: null,
      id: '90000000-0000-4000-8000-000000000002',
      prices: [],
      subtitle: null,
      thumbnail: null,
      title: 'Gift box',
    };

    return fixture;
  }
}
