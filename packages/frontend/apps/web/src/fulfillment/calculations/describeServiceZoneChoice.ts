import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';

export function describeServiceZoneChoice(
  serviceZoneChoice: ServiceZoneChoice,
): string {
  return `${serviceZoneChoice.fulfillmentSetName} · ${serviceZoneChoice.name}`;
}
