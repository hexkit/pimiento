import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type GeoZone } from '../../domain/models/GeoZone.js';
import { GeoZoneFindQuery } from '../models/GeoZoneFindQuery.js';

@injectable()
export class GeoZoneManagementInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async findMany(properties: GeoZoneFindQuery): Promise<GeoZone[]> {
    return this.#queryBus.send<GeoZone[]>(new GeoZoneFindQuery(properties));
  }

  public async findOne(properties: GeoZoneFindQuery): Promise<GeoZone | null> {
    const [geoZone]: GeoZone[] = await this.findMany(properties);

    return geoZone ?? null;
  }
}
