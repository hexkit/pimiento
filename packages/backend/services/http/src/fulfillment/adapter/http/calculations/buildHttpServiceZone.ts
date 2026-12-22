import { type ServiceZone } from '@pimiento/backend-fulfillment-grpc';
import { type ServiceZone as HttpServiceZone } from '@pimiento/backend-http';

export function buildHttpServiceZone(
  serviceZones: ServiceZone[],
): HttpServiceZone {
  const [serviceZone]: ServiceZone[] = serviceZones;

  if (serviceZone === undefined) {
    throw new Error('The service zone service answered without a service zone');
  }

  return {
    fulfillmentSetId: serviceZone.fulfillmentSetId,
    id: serviceZone.id,
    name: serviceZone.name,
  };
}
