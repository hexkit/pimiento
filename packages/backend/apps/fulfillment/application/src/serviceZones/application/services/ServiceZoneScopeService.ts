import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { FulfillmentSetFindQuery } from '../../../fulfillmentSets/application/models/FulfillmentSetFindQuery.js';
import { FulfillmentSetNotFoundError } from '../../../fulfillmentSets/application/models/FulfillmentSetNotFoundError.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../../../fulfillmentSets/application/ports/FulfillmentSetPersistenceOutputPort.js';
import { type FulfillmentSet } from '../../../fulfillmentSets/domain/models/FulfillmentSet.js';
import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import { ServiceZoneNotFoundError } from '../models/ServiceZoneNotFoundError.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';

@injectable()
export class ServiceZoneScopeService {
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
  }

  public async assertFulfillmentSetsOfStore(
    storeId: string,
    fulfillmentSetIds: readonly string[],
  ): Promise<void> {
    if (!isUuid(storeId) || !fulfillmentSetIds.every(isUuid)) {
      throw new FulfillmentSetNotFoundError();
    }

    const fulfillmentSets: FulfillmentSet[] =
      await this.#fulfillmentSetPersistenceOutputPort.findMany(
        new FulfillmentSetFindQuery({
          filters: {
            ids: fulfillmentSetIds,
            storeIds: [storeId],
          },
        }),
      );

    if (fulfillmentSets.length < countDistinctIds(fulfillmentSetIds)) {
      throw new FulfillmentSetNotFoundError();
    }
  }

  public async assertServiceZonesOfFulfillmentSet(
    fulfillmentSetId: string,
    serviceZoneIds: readonly string[],
  ): Promise<void> {
    if (!serviceZoneIds.every(isUuid)) {
      throw new ServiceZoneNotFoundError();
    }

    const serviceZones: ServiceZone[] =
      await this.#serviceZonePersistenceOutputPort.findMany(
        new ServiceZoneFindQuery({
          filters: {
            fulfillmentSetIds: [fulfillmentSetId],
            ids: serviceZoneIds,
          },
        }),
      );

    if (serviceZones.length < countDistinctIds(serviceZoneIds)) {
      throw new ServiceZoneNotFoundError();
    }
  }
}
