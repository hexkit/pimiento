import {
  type ServiceZone,
  type ServiceZoneCreation,
} from '@pimiento/backend-http';

import { assertStatus } from '../../http/assertions/assertStatus.js';
import { requireContractBody } from '../../http/calculations/requireContractBody.js';
import { type RecordedHttpResponse } from '../../http/models/RecordedHttpResponse.js';
import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';
import { addServiceZoneOperation } from '../data/fulfillmentHttpOperations.js';
import { type ScenarioFulfillmentSet } from '../models/ScenarioFulfillmentSet.js';
import { sendFulfillmentOperation } from './sendFulfillmentOperation.js';

const SERVICE_ZONE_ADDED_STATUS: number = 201;

export async function addServiceZone(
  world: E2eWorld,
  name: string,
  serviceZoneAlias: string,
  fulfillmentSet: ScenarioFulfillmentSet,
): Promise<void> {
  const serviceZoneCreation: ServiceZoneCreation = {
    name: serviceZoneAlias,
  };

  const response: RecordedHttpResponse = await sendFulfillmentOperation(
    world,
    name,
    addServiceZoneOperation,
    { fulfillmentSetId: fulfillmentSet.id, storeId: fulfillmentSet.storeId },
    serviceZoneCreation,
  );

  assertStatus(response, SERVICE_ZONE_ADDED_STATUS);

  const serviceZone: ServiceZone = requireContractBody(response, 'ServiceZone');

  world.resources.record('serviceZone', serviceZoneAlias, {
    fulfillmentSetId: serviceZone.fulfillmentSetId,
    id: serviceZone.id,
    storeId: fulfillmentSet.storeId,
  });
}
