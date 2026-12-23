import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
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
    if (!isValidFindQuery(query)) {
      throw new FulfillmentFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const fulfillmentSetIds: string[] | undefined = filterUuids(
      query.filters.fulfillmentSetIds,
    );

    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (
      ids?.length === 0 ||
      fulfillmentSetIds?.length === 0 ||
      storeIds?.length === 0
    ) {
      return [];
    }

    return this.#serviceZonePersistenceOutputPort.findMany(
      new ServiceZoneFindQuery({
        filters: {
          ...query.filters,
          fulfillmentSetIds,
          ids,
          nameLike: query.filters.nameLike?.trim(),
          storeIds,
        },
        pagination: query.pagination,
      }),
    );
  }
}
