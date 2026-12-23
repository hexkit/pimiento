import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';
import {
  type GeoZonePersistenceOutputPort,
  geoZonePersistenceOutputPortIdentifier,
} from '../ports/GeoZonePersistenceOutputPort.js';

@QueryHandler({
  query: GeoZoneFindQuery,
})
@injectable()
export class GeoZoneFindQueryHandler implements CqrsQueryHandler<
  GeoZoneFindQuery,
  GeoZone[]
> {
  readonly #geoZonePersistenceOutputPort: GeoZonePersistenceOutputPort;

  constructor(
    @inject(geoZonePersistenceOutputPortIdentifier)
    geoZonePersistenceOutputPort: GeoZonePersistenceOutputPort,
  ) {
    this.#geoZonePersistenceOutputPort = geoZonePersistenceOutputPort;
  }

  public async handle(query: GeoZoneFindQuery): Promise<GeoZone[]> {
    if (!isValidFindQuery(query)) {
      throw new FulfillmentFindQueryInvalidError();
    }

    const fulfillmentSetIds: string[] | undefined = filterUuids(
      query.filters.fulfillmentSetIds,
    );
    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const serviceZoneIds: string[] | undefined = filterUuids(
      query.filters.serviceZoneIds,
    );

    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (
      fulfillmentSetIds?.length === 0 ||
      ids?.length === 0 ||
      serviceZoneIds?.length === 0 ||
      storeIds?.length === 0
    ) {
      return [];
    }

    return this.#geoZonePersistenceOutputPort.findMany(
      new GeoZoneFindQuery({
        filters: {
          ...query.filters,
          fulfillmentSetIds,
          ids,
          serviceZoneIds,
          storeIds,
        },
        pagination: query.pagination,
      }),
    );
  }
}
