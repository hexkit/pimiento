import 'server-only';

import {
  type PublishedProduct,
  type PublishedProductVariant,
  type StoreCountry,
} from '@pimiento/backend-http';

import { listStoreCountries } from '../../countries/server/listStoreCountries.ts';
import { combineHttpApiResults } from '../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type ProductDetails } from '../models/ProductDetails.ts';
import {
  findPublishedProduct,
  listPublishedProductVariants,
} from './publishedProductHttpApi.ts';

export async function getProductDetails(
  storeId: string,
  productId: string,
): Promise<HttpApiResult<ProductDetails>> {
  const result: HttpApiResult<
    readonly [PublishedProduct, PublishedProductVariant[], StoreCountry[]]
  > = combineHttpApiResults(
    await Promise.all([
      findPublishedProduct(storeId, productId),
      listPublishedProductVariants(storeId, productId),
      listStoreCountries(storeId),
    ]),
  );

  if (!result.isSuccess) {
    return result;
  }

  const [product, variants, storeCountries] = result.value;

  return { isSuccess: true, value: { product, storeCountries, variants } };
}
