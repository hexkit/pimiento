import { callGrpcUnary } from '@pimiento/backend-grpc';
import { type CreateStoreResponse } from '@pimiento/backend-store-store-grpc';

import { createFulfillmentSet } from '../../fulfillment/actions/createFulfillmentSet.js';
import { createShippingProfiles } from '../../fulfillment/actions/createShippingProfiles.js';
import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { createPriceRegions } from '../../priceRegions/actions/createPriceRegions.js';
import { createCatalog } from '../../products/actions/createCatalog.js';
import { requireReference } from '../../references/calculations/requireReference.js';
import { createTaxSetup } from '../../taxes/actions/createTaxSetup.js';
import { type SeedStore } from '../models/SeedStore.js';

export async function createStore(
  grpcClients: GrpcClients,
  seedStore: SeedStore,
  userIdByEmail: ReadonlyMap<string, string>,
): Promise<void> {
  const { store }: CreateStoreResponse = await callGrpcUnary(
    grpcClients.store.create.bind(grpcClients.store),
    { name: seedStore.name },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  if (store === undefined) {
    throw new Error(`The store service answered no store ${seedStore.name}`);
  }

  for (const managerEmail of seedStore.managerEmails) {
    await callGrpcUnary(
      grpcClients.storeManager.add.bind(grpcClients.storeManager),
      {
        storeId: store.id,
        userId: requireReference(userIdByEmail, managerEmail),
      },
      GRPC_TIMEOUT_MILLISECONDS,
    );
  }

  await createPriceRegions(grpcClients, store.id, seedStore.priceRegions);

  const shippingProfileIdByName: ReadonlyMap<string, string> =
    await createShippingProfiles(
      grpcClients,
      store.id,
      seedStore.shippingProfileNames,
    );

  for (const fulfillmentSet of seedStore.fulfillmentSets) {
    await createFulfillmentSet(
      grpcClients,
      store.id,
      fulfillmentSet,
      shippingProfileIdByName,
    );
  }

  const taxClassIdByName: ReadonlyMap<string, string> = await createTaxSetup(
    grpcClients,
    store.id,
    seedStore.taxSetup,
  );

  await createCatalog(
    grpcClients,
    store.id,
    seedStore.catalog,
    shippingProfileIdByName,
    taxClassIdByName,
  );
}
