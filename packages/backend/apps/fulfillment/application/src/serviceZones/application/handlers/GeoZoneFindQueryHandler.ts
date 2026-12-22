import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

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
    return this.#geoZonePersistenceOutputPort.findMany(query);
  }
}
