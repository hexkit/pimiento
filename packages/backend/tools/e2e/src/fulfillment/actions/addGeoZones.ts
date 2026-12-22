import { type GeoZoneCreation } from '@pimiento/backend-http';

import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { addGeoZonesOperation } from '../data/fulfillmentHttpOperations.js';
import { type ScenarioServiceZone } from '../models/ScenarioServiceZone.js';
import { sendFulfillmentOperation } from './sendFulfillmentOperation.js';

export async function addGeoZones(
  world: E2eWorld,
  name: string,
  serviceZone: ScenarioServiceZone,
  geoZones: readonly GeoZoneCreation[],
): Promise<RecordedHttpResponse> {
  return sendFulfillmentOperation(
    world,
    name,
    addGeoZonesOperation,
    {
      fulfillmentSetId: serviceZone.fulfillmentSetId,
      serviceZoneId: serviceZone.id,
      storeId: serviceZone.storeId,
    },
    { geoZones },
  );
}
