import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildSearchWindow } from '../../../searches/application/calculations/buildSearchWindow.js';
import { isValidPageRequest } from '../../../searches/application/calculations/isValidPageRequest.js';
import { FulfillmentSearchQueryInvalidError } from '../../../searches/application/models/FulfillmentSearchQueryInvalidError.js';
import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneSearchQuery } from '../models/GeoZoneSearchQuery.js';
import {
  type GeoZonePersistenceOutputPort,
  geoZonePersistenceOutputPortIdentifier,
} from '../ports/GeoZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';

@QueryHandler({
  query: GeoZoneSearchQuery,
})
@injectable()
export class GeoZoneSearchQueryHandler implements CqrsQueryHandler<
  GeoZoneSearchQuery,
  GeoZone[]
> {
  readonly #geoZonePersistenceOutputPort: GeoZonePersistenceOutputPort;
  readonly #serviceZoneScopeService: ServiceZoneScopeService;

  constructor(
    @inject(geoZonePersistenceOutputPortIdentifier)
    geoZonePersistenceOutputPort: GeoZonePersistenceOutputPort,
    @inject(ServiceZoneScopeService)
    serviceZoneScopeService: ServiceZoneScopeService,
  ) {
    this.#geoZonePersistenceOutputPort = geoZonePersistenceOutputPort;
    this.#serviceZoneScopeService = serviceZoneScopeService;
  }

  public async handle(query: GeoZoneSearchQuery): Promise<GeoZone[]> {
    if (!isValidPageRequest(query)) {
      throw new FulfillmentSearchQueryInvalidError();
    }

    await this.#serviceZoneScopeService.assertFulfillmentSetsOfStore(
      query.storeId,
      [query.fulfillmentSetId],
    );
    await this.#serviceZoneScopeService.assertServiceZonesOfFulfillmentSet(
      query.fulfillmentSetId,
      [query.serviceZoneId],
    );

    return this.#geoZonePersistenceOutputPort.search({
      ...buildSearchWindow(query),
      serviceZoneId: query.serviceZoneId,
    });
  }
}
