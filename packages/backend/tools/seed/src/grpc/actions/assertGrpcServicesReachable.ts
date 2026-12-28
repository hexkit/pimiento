import { type Client } from '@grpc/grpc-js';

import { GRPC_TIMEOUT_MILLISECONDS } from '../data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../models/GrpcClients.js';

async function assertReachable(service: string, client: Client): Promise<void> {
  return new Promise<void>(
    (resolve: () => void, reject: (error: Error) => void): void => {
      client.waitForReady(
        Date.now() + GRPC_TIMEOUT_MILLISECONDS,
        (error: Error | undefined): void => {
          if (error === undefined) {
            resolve();
          } else {
            reject(
              new Error(`The ${service} gRPC service does not answer`, {
                cause: error,
              }),
            );
          }
        },
      );
    },
  );
}

export async function assertGrpcServicesReachable(
  grpcClients: GrpcClients,
): Promise<void> {
  await Promise.all([
    assertReachable('auth', grpcClients.user),
    assertReachable('fulfillment', grpcClients.fulfillmentSet),
    assertReachable('price', grpcClients.currency),
    assertReachable('product', grpcClients.product),
    assertReachable('store', grpcClients.store),
    assertReachable('tax', grpcClients.tax),
  ]);
}
