import {
  type CreateManyFulfillmentSetResponse,
  type CreateManyServiceZoneResponse,
  type CreateServiceZone,
  type CreateShippingOption,
  type FulfillmentSet,
  type ServiceZone,
} from '@pimiento/backend-fulfillment-grpc';
import { callGrpcUnary } from '@pimiento/backend-grpc';

import { GRPC_TIMEOUT_MILLISECONDS } from '../../grpc/data/grpcTimeoutMilliseconds.js';
import { type GrpcClients } from '../../grpc/models/GrpcClients.js';
import { buildPrices } from '../../prices/calculations/buildPrices.js';
import { indexIds } from '../../references/calculations/indexIds.js';
import { requireReference } from '../../references/calculations/requireReference.js';
import { type SeedFulfillmentSet } from '../models/SeedFulfillmentSet.js';
import { type SeedServiceZone } from '../models/SeedServiceZone.js';
import { type SeedShippingOption } from '../models/SeedShippingOption.js';

export async function createFulfillmentSet(
  {
    fulfillmentSet: fulfillmentSetClient,
    serviceZone: serviceZoneClient,
    shippingOption: shippingOptionClient,
  }: GrpcClients,
  storeId: string,
  seedFulfillmentSet: SeedFulfillmentSet,
  shippingProfileIdByName: ReadonlyMap<string, string>,
  stockLocationIdByName: ReadonlyMap<string, string>,
): Promise<void> {
  const { fulfillmentSets }: CreateManyFulfillmentSetResponse =
    await callGrpcUnary(
      fulfillmentSetClient.createMany.bind(fulfillmentSetClient),
      {
        fulfillmentSets: [
          {
            name: seedFulfillmentSet.name,
            stockLocationId: requireReference(
              stockLocationIdByName,
              seedFulfillmentSet.stockLocationName,
            ),
            storeId,
          },
        ],
      },
      GRPC_TIMEOUT_MILLISECONDS,
    );
  const fulfillmentSetId: string = requireReference(
    indexIds(
      fulfillmentSets,
      (fulfillmentSet: FulfillmentSet): string => fulfillmentSet.name,
    ),
    seedFulfillmentSet.name,
  );

  const { serviceZones }: CreateManyServiceZoneResponse = await callGrpcUnary(
    serviceZoneClient.createMany.bind(serviceZoneClient),
    {
      serviceZones: seedFulfillmentSet.serviceZones.map(
        (serviceZone: SeedServiceZone): CreateServiceZone => ({
          fulfillmentSetId,
          geoZones: [...serviceZone.geoZones],
          name: serviceZone.name,
        }),
      ),
      storeId,
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );
  const serviceZoneIdByName: ReadonlyMap<string, string> = indexIds(
    serviceZones,
    (serviceZone: ServiceZone): string => serviceZone.name,
  );

  await callGrpcUnary(
    shippingOptionClient.createMany.bind(shippingOptionClient),
    {
      shippingOptions: seedFulfillmentSet.serviceZones.flatMap(
        (serviceZone: SeedServiceZone): CreateShippingOption[] =>
          serviceZone.shippingOptions.map(
            (shippingOption: SeedShippingOption): CreateShippingOption => ({
              name: shippingOption.name,
              priceSet: { prices: buildPrices(shippingOption.centsByCurrency) },
              serviceZoneId: requireReference(
                serviceZoneIdByName,
                serviceZone.name,
              ),
              shippingProfileId: requireReference(
                shippingProfileIdByName,
                shippingOption.shippingProfileName,
              ),
            }),
          ),
      ),
      storeId,
    },
    GRPC_TIMEOUT_MILLISECONDS,
  );
}
