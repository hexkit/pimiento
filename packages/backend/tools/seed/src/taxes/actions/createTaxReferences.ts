import { callGrpcUnary } from '@pimiento/backend-grpc';
import {
  type CreateManyTaxClassResponse,
  type CreateManyTaxRequirementResponse,
  type CreateManyTaxZoneResponse,
  type CreateTaxClass,
  type TaxClass,
  type TaxRequirement,
  type TaxZone,
} from '@pimiento/backend-tax-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { indexIds } from '../../references/calculations/indexIds.js';
import { type SeedTaxSetup } from '../models/SeedTaxSetup.js';
import { type TaxReferences } from '../models/TaxReferences.js';

/** Creates what tax rules name: the tax classes, requirements and zones. */
export async function createTaxReferences(
  {
    taxClass: taxClassClient,
    taxRequirement: taxRequirementClient,
    taxZone: taxZoneClient,
  }: GrpcClients,
  storeId: string,
  { classNames, requirements, zones }: SeedTaxSetup,
): Promise<TaxReferences> {
  const { taxClasses }: CreateManyTaxClassResponse = await callGrpcUnary(
    taxClassClient.createMany.bind(taxClassClient),
    {
      storeId,
      taxClasses: classNames.map((name: string): CreateTaxClass => ({ name })),
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );
  const { taxRequirements }: CreateManyTaxRequirementResponse =
    await callGrpcUnary(
      taxRequirementClient.createMany.bind(taxRequirementClient),
      { storeId, taxRequirements: [...requirements] },
      GRPC_TIMEOUT_MILLISECONDS,
    );
  const { taxZones }: CreateManyTaxZoneResponse = await callGrpcUnary(
    taxZoneClient.createMany.bind(taxZoneClient),
    { storeId, taxZones: [...zones] },
    GRPC_TIMEOUT_MILLISECONDS,
  );

  return {
    classIdByName: indexIds(
      taxClasses,
      (taxClass: TaxClass): string => taxClass.name,
    ),
    requirementIdByName: indexIds(
      taxRequirements,
      (taxRequirement: TaxRequirement): string => taxRequirement.name,
    ),
    zoneIdByName: indexIds(
      taxZones,
      (taxZone: TaxZone): string => taxZone.name,
    ),
  };
}
