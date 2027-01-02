import { findCountryName } from '../../common/calculations/findCountryName.ts';
import { resolveShopperCountry } from '../../countries/calculations/resolveShopperCountry.ts';
import { CountryChoice } from '../../countries/components/CountryChoice.tsx';
import { type ShopperCountry } from '../../countries/models/ShopperCountry.ts';
import { type ProductDetails } from '../models/ProductDetails.ts';
import { ProductDetailsView } from './ProductDetailsView.tsx';

interface ProductDetailsOverviewProps {
  chosenCountryCode: string | undefined;
  details: ProductDetails;
}

export function ProductDetailsOverview({
  chosenCountryCode,
  details: { product, storeCountries, variants },
}: ProductDetailsOverviewProps): React.JSX.Element {
  const shopperCountry: ShopperCountry = resolveShopperCountry(
    storeCountries,
    chosenCountryCode,
  );

  return (
    <ProductDetailsView
      deliveryCountry={
        shopperCountry.storeCountry === undefined
          ? undefined
          : {
              code: shopperCountry.storeCountry.countryCode,
              currencyCode: shopperCountry.storeCountry.currency.code,
              name: findCountryName(shopperCountry.storeCountry.countryCode),
            }
      }
      key={product.id}
      product={product}
      variants={variants}
    >
      <CountryChoice
        shopperCountry={shopperCountry}
        storeCountries={storeCountries}
      />
    </ProductDetailsView>
  );
}
