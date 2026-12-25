import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindOneProductResponse,
  type Product,
  type ProductServiceClient,
} from '@pimiento/backend-product-grpc';

import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { PRODUCT_GRPC_TIMEOUT_MILLISECONDS } from '../data/productGrpcTimeoutMilliseconds.js';

export async function findProductOrThrow(
  productServiceClient: ProductServiceClient,
  storeId: string,
  productId: string,
): Promise<Product> {
  const response: FindOneProductResponse = await callGrpcUnary(
    productServiceClient.findOne.bind(productServiceClient),
    { filters: { ids: [productId], statuses: [], storeIds: [storeId] } },
    PRODUCT_GRPC_TIMEOUT_MILLISECONDS,
  );

  if (response.product === undefined) {
    throw new ProblemError('product-not-found');
  }

  return response.product;
}
