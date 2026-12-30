import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyProductCategoryResponse,
  type FindManyProductOptionResponse,
  type FindManyProductResponse,
  type FindManyProductTagResponse,
  type FindManyProductTypeResponse,
} from '@pimiento/backend-product-grpc';

import { deleteStoreEntities } from '../../grpc/actions/deleteStoreEntities.js';
import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';

export async function deleteCatalog(
  {
    product: productClient,
    productCategory: productCategoryClient,
    productOption: productOptionClient,
    productTag: productTagClient,
    productType: productTypeClient,
  }: GrpcClients,
  storeId: string,
): Promise<void> {
  const { products }: FindManyProductResponse = await callGrpcUnary(
    productClient.findMany.bind(productClient),
    { filters: { ids: [], statuses: [], storeIds: [storeId] } },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  await deleteStoreEntities(
    productClient.deleteMany.bind(productClient),
    storeId,
    products,
  );

  const [
    { productCategories },
    { productOptions },
    { productTags },
    { productTypes },
  ]: [
    FindManyProductCategoryResponse,
    FindManyProductOptionResponse,
    FindManyProductTagResponse,
    FindManyProductTypeResponse,
  ] = await Promise.all([
    callGrpcUnary(
      productCategoryClient.findMany.bind(productCategoryClient),
      {
        filters: {
          ids: [],
          parentCategoryIds: [],
          productIds: [],
          storeIds: [storeId],
        },
      },
      GRPC_TIMEOUT_MILLISECONDS,
    ),
    callGrpcUnary(
      productOptionClient.findMany.bind(productOptionClient),
      { filters: { ids: [], storeIds: [storeId] } },
      GRPC_TIMEOUT_MILLISECONDS,
    ),
    callGrpcUnary(
      productTagClient.findMany.bind(productTagClient),
      { filters: { ids: [], productIds: [], storeIds: [storeId] } },
      GRPC_TIMEOUT_MILLISECONDS,
    ),
    callGrpcUnary(
      productTypeClient.findMany.bind(productTypeClient),
      { filters: { ids: [], storeIds: [storeId] } },
      GRPC_TIMEOUT_MILLISECONDS,
    ),
  ]);

  await deleteStoreEntities(
    productCategoryClient.deleteMany.bind(productCategoryClient),
    storeId,
    productCategories,
  );
  await deleteStoreEntities(
    productOptionClient.deleteMany.bind(productOptionClient),
    storeId,
    productOptions,
  );
  await deleteStoreEntities(
    productTagClient.deleteMany.bind(productTagClient),
    storeId,
    productTags,
  );
  await deleteStoreEntities(
    productTypeClient.deleteMany.bind(productTypeClient),
    storeId,
    productTypes,
  );
}
