import {
  type CartServiceClient,
  type FindOneCartResponse,
} from '@pimiento/backend-cart-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { ProblemError } from '../../../../problems/application/models/ProblemError.js';
import { CART_GRPC_TIMEOUT_MILLISECONDS } from '../data/cartGrpcTimeoutMilliseconds.js';

export async function checkCartExists(
  cartServiceClient: CartServiceClient,
  cartId: string,
  userId: string,
): Promise<void> {
  const response: FindOneCartResponse = await callGrpcUnary(
    cartServiceClient.findOne.bind(cartServiceClient),
    { filters: { ids: [cartId], storeIds: [], userIds: [userId] } },
    CART_GRPC_TIMEOUT_MILLISECONDS,
  );

  if (response.cart === undefined) {
    throw new ProblemError('cart-not-found');
  }
}
