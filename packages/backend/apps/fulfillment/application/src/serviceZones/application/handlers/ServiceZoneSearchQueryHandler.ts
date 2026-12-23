import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildSearchWindow } from '../../../searches/application/calculations/buildSearchWindow.js';
import { isValidNameSearch } from '../../../searches/application/calculations/isValidNameSearch.js';
import { FulfillmentSearchQueryInvalidError } from '../../../searches/application/models/FulfillmentSearchQueryInvalidError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type ServiceZone } from '../../domain/models/ServiceZone.js';
import { ServiceZoneSearchQuery } from '../models/ServiceZoneSearchQuery.js';
import {
  type ServiceZonePersistenceOutputPort,
  serviceZonePersistenceOutputPortIdentifier,
} from '../ports/ServiceZonePersistenceOutputPort.js';
import { ServiceZoneScopeService } from '../services/ServiceZoneScopeService.js';

@QueryHandler({
  query: ServiceZoneSearchQuery,
})
@injectable()
export class ServiceZoneSearchQueryHandler implements CqrsQueryHandler<
  ServiceZoneSearchQuery,
  ServiceZone[]
> {
  readonly #serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort;
  readonly #serviceZoneScopeService: ServiceZoneScopeService;

  constructor(
    @inject(serviceZonePersistenceOutputPortIdentifier)
    serviceZonePersistenceOutputPort: ServiceZonePersistenceOutputPort,
    @inject(ServiceZoneScopeService)
    serviceZoneScopeService: ServiceZoneScopeService,
  ) {
    this.#serviceZonePersistenceOutputPort = serviceZonePersistenceOutputPort;
    this.#serviceZoneScopeService = serviceZoneScopeService;
  }

  public async handle(query: ServiceZoneSearchQuery): Promise<ServiceZone[]> {
    if (!isValidNameSearch(query)) {
      throw new FulfillmentSearchQueryInvalidError();
    }

    await this.#serviceZoneScopeService.assertFulfillmentSetsOfStore(
      query.storeId,
      [query.fulfillmentSetId],
    );

    const ids: string[] | undefined = query.ids?.filter(isUuid);

    if (ids?.length === 0) {
      return [];
    }

    return this.#serviceZonePersistenceOutputPort.search({
      ...buildSearchWindow(query),
      fulfillmentSetId: query.fulfillmentSetId,
      ids,
      nameLike: query.nameLike?.trim(),
    });
  }
}
