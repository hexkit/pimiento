import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindOnePublishedProductResponse,
  type PublishedProduct,
  type PublishedProductServiceClient,
} from '@pimiento/backend-product-grpc';

import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../data/productGrpcTimeoutMilliseconds.js';

export async function findPublishedProductOrThrow(
  publishedProductServiceClient: PublishedProductServiceClient,
  storeId: string,
  productId: string,
): Promise<PublishedProduct> {
  const response: FindOnePublishedProductResponse = await callGrpcUnary(
    publishedProductServiceClient.findOne.bind(publishedProductServiceClient),
    { filters: { ids: [productId], storeIds: [storeId] } },
    PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
  );

  if (response.publishedProduct === undefined) {
    throw new ProblemError('product-not-found');
  }

  return response.publishedProduct;
}
