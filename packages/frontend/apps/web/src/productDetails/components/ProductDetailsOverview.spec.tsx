import { beforeAll, describe, expect, it, vitest } from 'vitest';

vitest.mock(import('../../countries/components/CountryChoice.tsx'), () => ({
  CountryChoice: vitest.fn<() => React.JSX.Element>(),
}));
vitest.mock(import('./ProductDetailsView.tsx'), () => ({
  ProductDetailsView: vitest.fn<() => React.JSX.Element>(),
}));

import { CountryChoice } from '../../countries/components/CountryChoice.tsx';
import { StoreCountryFixtures } from '../../countries/fixtures/StoreCountryFixtures.ts';
import { type ShopperCountry } from '../../countries/models/ShopperCountry.ts';
import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { type DeliveryCountry } from '../models/DeliveryCountry.ts';
import { ProductDetailsOverview } from './ProductDetailsOverview.tsx';
import { ProductDetailsView } from './ProductDetailsView.tsx';

describe(ProductDetailsOverview, () => {
  describe.each<
    [string, string | undefined, DeliveryCountry | undefined, ShopperCountry]
  >([
    [
      'a country that the store serves',
      'PT',
      { code: 'PT', currencyCode: 'eur', name: 'Portugal' },
      {
        storeCountry: StoreCountryFixtures.any,
        unservedCountryCode: undefined,
      },
    ],
    [
      'no country',
      undefined,
      undefined,
      { storeCountry: undefined, unservedCountryCode: undefined },
    ],
  ])(
    'having %s',
    (
      _: string,
      chosenCountryCodeFixture: string | undefined,
      expectedDeliveryCountry: DeliveryCountry | undefined,
      expectedShopperCountry: ShopperCountry,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = ProductDetailsOverview({
            chosenCountryCode: chosenCountryCodeFixture,
            details: PublishedProductFixtures.anyDetails,
          });
        });

        it('should render the product with the country and the choice of another', () => {
          expect(result).toStrictEqual(
            <ProductDetailsView
              deliveryCountry={expectedDeliveryCountry}
              key={PublishedProductFixtures.any.id}
              product={PublishedProductFixtures.any}
              variants={PublishedProductFixtures.anyVariants}
            >
              <CountryChoice
                shopperCountry={expectedShopperCountry}
                storeCountries={StoreCountryFixtures.anyList}
              />
            </ProductDetailsView>,
          );
        });
      });
    },
  );
});
