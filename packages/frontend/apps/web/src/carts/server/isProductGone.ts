import 'server-only';

import { type PublishedProduct } from '@pimiento/backend-http';

import {
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { findPublishedProduct } from '../../productDetails/server/publishedProductHttpApi.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';

const CODES_OF_A_PRODUCT_THAT_IS_GONE: readonly HttpApiFailureCode[] = [
  'product-not-found',
  'store-not-found',
];

export async function isProductGone({
  productId,
  storeId,
}: CartItemChoice): Promise<boolean> {
  const result: HttpApiResult<PublishedProduct> = await findPublishedProduct(
    storeId,
    productId,
  );

  return (
    !result.isSuccess && CODES_OF_A_PRODUCT_THAT_IS_GONE.includes(result.code)
  );
}
