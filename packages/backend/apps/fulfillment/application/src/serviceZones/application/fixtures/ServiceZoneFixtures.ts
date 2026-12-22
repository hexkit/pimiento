import { FulfillmentSetFixtures } from '../../../fulfillmentSets/application/fixtures/FulfillmentSetFixtures.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';

export class ServiceZoneFixtures {
  public static get any(): ServiceZone {
    const fixture: ServiceZone = {
      fulfillmentSetId: FulfillmentSetFixtures.any.id,
      id: '10000000-0000-4000-8000-000000000001',
      name: 'Iberia',
    };

    return fixture;
  }
}
