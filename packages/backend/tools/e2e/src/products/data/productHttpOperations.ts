import { type HttpOperation } from '../../http/models/HttpOperation.js';

const PRODUCTS_PATH: string = '/v1/stores/{storeId}/products';
const PRODUCT_PATH: string = `${PRODUCTS_PATH}/{productId}`;
const PRODUCT_CATEGORIES_PATH: string =
  '/v1/stores/{storeId}/product-categories';
const PRODUCT_CATEGORY_PATH: string = `${PRODUCT_CATEGORIES_PATH}/{productCategoryId}`;
const PRODUCT_OPTIONS_PATH: string = '/v1/stores/{storeId}/product-options';
const PRODUCT_OPTION_PATH: string = `${PRODUCT_OPTIONS_PATH}/{productOptionId}`;
const PRODUCT_TAGS_PATH: string = '/v1/stores/{storeId}/product-tags';
const PRODUCT_TAG_PATH: string = `${PRODUCT_TAGS_PATH}/{productTagId}`;
const PRODUCT_TYPES_PATH: string = '/v1/stores/{storeId}/product-types';
const PRODUCT_TYPE_PATH: string = `${PRODUCT_TYPES_PATH}/{productTypeId}`;
const PRODUCT_VARIANTS_PATH: string = `${PRODUCT_PATH}/variants`;
const PRODUCT_VARIANT_PATH: string = `${PRODUCT_VARIANTS_PATH}/{productVariantId}`;
const PUBLISHED_PRODUCTS_PATH: string =
  '/v1/stores/{storeId}/published-products';

export const createProductCategoryOperation: HttpOperation = {
  method: 'POST',
  path: PRODUCT_CATEGORIES_PATH,
};

export const deleteProductCategoryOperation: HttpOperation = {
  method: 'DELETE',
  path: PRODUCT_CATEGORY_PATH,
};

export const searchProductCategoriesOperation: HttpOperation = {
  method: 'GET',
  path: PRODUCT_CATEGORIES_PATH,
};

export const updateProductCategoryOperation: HttpOperation = {
  method: 'PATCH',
  path: PRODUCT_CATEGORY_PATH,
};

export const createProductOperation: HttpOperation = {
  method: 'POST',
  path: PRODUCTS_PATH,
};

export const deleteProductOperation: HttpOperation = {
  method: 'DELETE',
  path: PRODUCT_PATH,
};

export const searchProductsOperation: HttpOperation = {
  method: 'GET',
  path: PRODUCTS_PATH,
};

export const readPublishedProductsOperation: HttpOperation = {
  method: 'GET',
  path: PUBLISHED_PRODUCTS_PATH,
};

export const readPublishedProductVariantsOperation: HttpOperation = {
  method: 'GET',
  path: `${PUBLISHED_PRODUCTS_PATH}/{productId}/variants`,
};

export const searchPublishedProductsOperation: HttpOperation = {
  method: 'POST',
  path: '/v1/stores/products/searches',
};

export const searchPublishedProductsOfStoreOperation: HttpOperation = {
  method: 'POST',
  path: `${PRODUCTS_PATH}/searches`,
};

export const updateProductOperation: HttpOperation = {
  method: 'PATCH',
  path: PRODUCT_PATH,
};

export const createProductOptionOperation: HttpOperation = {
  method: 'POST',
  path: PRODUCT_OPTIONS_PATH,
};

export const deleteProductOptionOperation: HttpOperation = {
  method: 'DELETE',
  path: PRODUCT_OPTION_PATH,
};

export const searchProductOptionsOperation: HttpOperation = {
  method: 'GET',
  path: PRODUCT_OPTIONS_PATH,
};

export const updateProductOptionOperation: HttpOperation = {
  method: 'PATCH',
  path: PRODUCT_OPTION_PATH,
};

export const createProductTagOperation: HttpOperation = {
  method: 'POST',
  path: PRODUCT_TAGS_PATH,
};

export const deleteProductTagOperation: HttpOperation = {
  method: 'DELETE',
  path: PRODUCT_TAG_PATH,
};

export const searchProductTagsOperation: HttpOperation = {
  method: 'GET',
  path: PRODUCT_TAGS_PATH,
};

export const updateProductTagOperation: HttpOperation = {
  method: 'PATCH',
  path: PRODUCT_TAG_PATH,
};

export const createProductTypeOperation: HttpOperation = {
  method: 'POST',
  path: PRODUCT_TYPES_PATH,
};

export const deleteProductTypeOperation: HttpOperation = {
  method: 'DELETE',
  path: PRODUCT_TYPE_PATH,
};

export const searchProductTypesOperation: HttpOperation = {
  method: 'GET',
  path: PRODUCT_TYPES_PATH,
};

export const updateProductTypeOperation: HttpOperation = {
  method: 'PATCH',
  path: PRODUCT_TYPE_PATH,
};

export const createProductVariantOperation: HttpOperation = {
  method: 'POST',
  path: PRODUCT_VARIANTS_PATH,
};

export const deleteProductVariantOperation: HttpOperation = {
  method: 'DELETE',
  path: PRODUCT_VARIANT_PATH,
};

export const searchProductVariantsOperation: HttpOperation = {
  method: 'GET',
  path: PRODUCT_VARIANTS_PATH,
};

export const updateProductVariantOperation: HttpOperation = {
  method: 'PATCH',
  path: PRODUCT_VARIANT_PATH,
};
