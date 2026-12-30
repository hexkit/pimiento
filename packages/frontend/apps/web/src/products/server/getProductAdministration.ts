import 'server-only';

import {
  type CurrencyList,
  type Product,
  type ProductCategory,
  type ProductOption,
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
import {
  PRODUCT_RELATION_PAGE_SIZE,
  PRODUCT_VARIANT_PAGE_SIZE,
} from '../models/productAdministrationLimits.ts';
import { type ProductPageNumbers } from '../models/ProductPageNumbers.ts';
import { type ProductRelationPage } from '../models/ProductRelation.ts';
import { findProduct } from './findProduct.ts';
import { findTaxClassCategoryOfProduct } from './findTaxClassCategoryOfProduct.ts';
import { findTaxClassOfProduct } from './findTaxClassOfProduct.ts';
import { listOptionsOfProduct } from './listOptionsOfProduct.ts';
import { searchProductOptions } from './productOptionHttpApi.ts';
import { searchProductTerms } from './productTermHttpApi.ts';
import { searchProductVariants } from './productVariantHttpApi.ts';
import { searchProductRelations } from './searchProductRelations.ts';

type ProductAdministrationValues = [
  ProductRelationPage,
  CurrencyList,
  ProductOption[],
  ProductOption[],
  ShippingProfile[],
  ProductType[],
  ProductRelationPage,
  ProductVariantPage,
  TaxClass | undefined,
  ProductCategory | undefined,
];

export async function getProductAdministration(
  accessToken: string,
  storeId: string,
  productId: string,
  pageNumbers: ProductPageNumbers,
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
        searchProductRelations(accessToken, storeId, 'category', {
          page: pageNumbers.categoryPage,
          pageSize: PRODUCT_RELATION_PAGE_SIZE,
          productId,
        }),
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
          searchProductTerms(accessToken, storeId, 'type', { page, pageSize }),
        ),
        searchProductRelations(accessToken, storeId, 'tag', {
          page: pageNumbers.tagPage,
          pageSize: PRODUCT_RELATION_PAGE_SIZE,
          productId,
        }),
        searchProductVariants(accessToken, storeId, productId, {
          page: pageNumbers.variantPage,
          pageSize: PRODUCT_VARIANT_PAGE_SIZE,
        }),
        findTaxClassOfProduct(accessToken, product),
        findTaxClassCategoryOfProduct(accessToken, product),
      ]),
    );

  if (!result.isSuccess) {
    return result;
  }

  const [
    categoryPage,
    { currencies },
    productOptions,
    sharedOptions,
    shippingProfiles,
    types,
    tagPage,
    variantPage,
    taxClass,
    taxClassCategory,
  ]: ProductAdministrationValues = result.value;

  return {
    isSuccess: true,
    value: {
      categoryPage,
      currencies,
      product,
      productOptions,
      sharedOptions,
      shippingProfiles,
      tagPage,
      taxClass,
      taxClassCategory,
      types,
      variantPage,
    },
  };
}
