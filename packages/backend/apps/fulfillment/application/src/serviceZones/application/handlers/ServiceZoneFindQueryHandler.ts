import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { ServiceZoneFindQuery } from '../models/ServiceZoneFindQuery.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';

@QueryHandler({
  query: ServiceZoneFindQuery,
})
@injectable()
export class ServiceZoneFindQueryHandler implements CqrsQueryHandler<
  ServiceZoneFindQuery,
  ServiceZone[]
> {
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
  }

  public async handle(query: ServiceZoneFindQuery): Promise<ServiceZone[]> {
    return this.#serviceZonePersistenceOutputPort.findMany(query);
  }
}
