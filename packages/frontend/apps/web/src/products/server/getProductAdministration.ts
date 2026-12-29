import 'server-only';

import {
  type CurrencyList,
  type Product,
  type ProductCategory,
  type ProductOption,
  type ProductTag,
  type ProductType,
  type ProductVariantPage,
  type ShippingProfile,
  type TaxClass,
} from '@pimiento/backend-http';

import { listCurrencies } from '../../currencies/server/currencyHttpApi.ts';
import { searchShippingProfiles } from '../../fulfillment/server/shippingProfileHttpApi.ts';
import { combineHttpApiResults } from '../../http/calculations/combineHttpApiResults.ts';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readEveryHttpApiPage } from '../../http/server/readEveryHttpApiPage.ts';
import { type ProductAdministration } from '../models/ProductAdministration.ts';
import { PRODUCT_VARIANT_PAGE_SIZE } from '../models/productAdministrationLimits.ts';
import { findProduct } from './findProduct.ts';
import { findTaxClassOfProduct } from './findTaxClassOfProduct.ts';
import { listOptionsOfProduct } from './listOptionsOfProduct.ts';
import { listProductCategories } from './listProductCategories.ts';
import { searchProductOptions } from './productOptionHttpApi.ts';
import { searchProductTerms } from './productTermHttpApi.ts';
import { searchProductVariants } from './productVariantHttpApi.ts';

type ProductAdministrationValues = [
  ProductCategory[],
  CurrencyList,
  ProductOption[],
  ProductOption[],
  ShippingProfile[],
  ProductTag[],
  ProductType[],
  ProductVariantPage,
  TaxClass | undefined,
];

export async function getProductAdministration(
  accessToken: string,
  storeId: string,
  productId: string,
  variantPageNumber: number,
): Promise<HttpApiResult<ProductAdministration>> {
  const productResult: HttpApiResult<Product> = await findProduct(
    accessToken,
    storeId,
    productId,
  );

  if (!productResult.isSuccess) {
    return productResult;
  }

  const product: Product = productResult.value;
  const result: HttpApiResult<ProductAdministrationValues> =
    combineHttpApiResults<ProductAdministrationValues>(
      await Promise.all([
        listProductCategories(accessToken, storeId),
        listCurrencies(accessToken),
        listOptionsOfProduct(accessToken, product),
        readEveryHttpApiPage(async (page: number, pageSize: number) =>
          searchProductOptions(accessToken, storeId, {
            isExclusive: false,
            page,
            pageSize,
          }),
        ),
        readEveryHttpApiPage(async (page: number, pageSize: number) =>
          searchShippingProfiles(accessToken, storeId, { page, pageSize }),
        ),
        readEveryHttpApiPage(async (page: number, pageSize: number) =>
          searchProductTerms(accessToken, storeId, 'tag', { page, pageSize }),
        ),
        readEveryHttpApiPage(async (page: number, pageSize: number) =>
          searchProductTerms(accessToken, storeId, 'type', { page, pageSize }),
        ),
        searchProductVariants(accessToken, storeId, productId, {
          page: variantPageNumber,
          pageSize: PRODUCT_VARIANT_PAGE_SIZE,
        }),
        findTaxClassOfProduct(accessToken, product),
      ]),
    );

  if (!result.isSuccess) {
    return result;
  }

  const [
    categories,
    { currencies },
    productOptions,
    sharedOptions,
    shippingProfiles,
    tags,
    types,
    variantPage,
    taxClass,
  ]: ProductAdministrationValues = result.value;

  return {
    isSuccess: true,
    value: {
      categories,
      currencies,
      product,
      productOptions,
      sharedOptions,
      shippingProfiles,
      tags,
      taxClass,
      types,
      variantPage,
    },
  };
}
