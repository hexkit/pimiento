import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type FindManyTaxClassResponse,
  type FindManyTaxRequirementResponse,
  type FindManyTaxResponse,
  type FindManyTaxZoneResponse,
} from '@pimiento/backend-tax-grpc';

import { deleteStoreEntities } from '../../grpc/actions/deleteStoreEntities.js';
import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';

/** The taxes go first, with their tax rules, because those name the rest. */
export async function deleteTaxSetup(
  {
    tax: taxClient,
    taxClass: taxClassClient,
    taxRequirement: taxRequirementClient,
    taxZone: taxZoneClient,
  }: GrpcClients,
  storeId: string,
): Promise<void> {
  const { taxes }: FindManyTaxResponse = await callGrpcUnary(
    taxClient.findMany.bind(taxClient),
    { filters: { ids: [], storeIds: [storeId], taxZoneIds: [] } },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  await deleteStoreEntities(
    taxClient.deleteMany.bind(taxClient),
    storeId,
    taxes,
  );

  const { taxClasses }: FindManyTaxClassResponse = await callGrpcUnary(
    taxClassClient.findMany.bind(taxClassClient),
    { filters: { ids: [], storeIds: [storeId] } },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  await deleteStoreEntities(
    taxClassClient.deleteMany.bind(taxClassClient),
    storeId,
    taxClasses,
  );

  const { taxRequirements }: FindManyTaxRequirementResponse =
    await callGrpcUnary(
      taxRequirementClient.findMany.bind(taxRequirementClient),
      { filters: { ids: [], storeIds: [storeId] } },
      GRPC_TIMEOUT_MILLISECONDS,
    );

  await deleteStoreEntities(
    taxRequirementClient.deleteMany.bind(taxRequirementClient),
    storeId,
    taxRequirements,
  );

  const { taxZones }: FindManyTaxZoneResponse = await callGrpcUnary(
    taxZoneClient.findMany.bind(taxZoneClient),
    { filters: { ids: [], storeIds: [storeId] } },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  await deleteStoreEntities(
    taxZoneClient.deleteMany.bind(taxZoneClient),
    storeId,
    taxZones,
  );
}
