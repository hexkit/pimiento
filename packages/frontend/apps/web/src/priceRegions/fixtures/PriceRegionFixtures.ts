import { type PriceRegion, type PriceRegionPage } from '@pimiento/backend-http';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { StoreFixtures } from '../../stores/fixtures/StoreFixtures.ts';

export class PriceRegionFixtures {
  public static get any(): PriceRegion {
    const fixture: PriceRegion = {
      countryCodes: ['ES', 'FR'],
      currencyCode: CurrencyFixtures.withCodeEur.code,
      id: 'a07e4f60-8c93-4415-8fc0-4b5c6d7e8f90',
      name: 'Eurozone',
      pricesIncludeTax: true,
      storeId: StoreFixtures.any.id,
    };

    return fixture;
  }

  public static get withoutTaxInPrices(): PriceRegion {
    const fixture: PriceRegion = {
      ...PriceRegionFixtures.any,
      countryCodes: ['US'],
      currencyCode: CurrencyFixtures.any.code,
      id: 'a07e4f60-8c93-4415-8fc0-4b5c6d7e8f91',
      name: 'United States',
      pricesIncludeTax: false,
    };

    return fixture;
  }

  public static get anyPage(): PriceRegionPage {
    const fixture: PriceRegionPage = {
      items: [PriceRegionFixtures.any],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }
}
