import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ShippingOption } from '../../domain/models/ShippingOption.js';
import { type ShippingOptionFindFilters } from '../models/ShippingOptionFindFilters.js';
import { ShippingOptionFindQuery } from '../models/ShippingOptionFindQuery.js';
import {
  type ShippingOptionPersistenceOutputPort,
  shippingOptionPersistenceOutputPortIdentifier,
} from '../ports/ShippingOptionPersistenceOutputPort.js';

@QueryHandler({
  query: ShippingOptionFindQuery,
})
@injectable()
export class ShippingOptionFindQueryHandler implements CqrsQueryHandler<
  ShippingOptionFindQuery,
  ShippingOption[]
> {
  readonly #shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort;

  constructor(
    @inject(shippingOptionPersistenceOutputPortIdentifier)
    shippingOptionPersistenceOutputPort: ShippingOptionPersistenceOutputPort,
  ) {
    this.#shippingOptionPersistenceOutputPort =
      shippingOptionPersistenceOutputPort;
  }

  public async handle(
    query: ShippingOptionFindQuery,
  ): Promise<ShippingOption[]> {
    if (!isValidFindQuery(query)) {
      throw new FulfillmentFindQueryInvalidError();
    }

    const filters: ShippingOptionFindFilters = {
      fulfillmentSetIds: filterUuids(query.filters.fulfillmentSetIds),
      ids: filterUuids(query.filters.ids),
      serviceZoneIds: filterUuids(query.filters.serviceZoneIds),
      shippingProfileIds: filterUuids(query.filters.shippingProfileIds),
      storeIds: filterUuids(query.filters.storeIds),
    };

    if (
      Object.values(filters).some(
        (ids: readonly string[] | undefined): boolean => ids?.length === 0,
      )
    ) {
      return [];
    }

    return this.#shippingOptionPersistenceOutputPort.findMany(
      new ShippingOptionFindQuery({
        filters,
        pagination: query.pagination,
      }),
    );
  }
}
