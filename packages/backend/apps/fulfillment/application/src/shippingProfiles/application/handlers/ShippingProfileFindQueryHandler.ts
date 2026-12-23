import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ShippingProfile } from '../../domain/models/ShippingProfile.js';
import { ShippingProfileFindQuery } from '../models/ShippingProfileFindQuery.js';
import {
  type ShippingProfilePersistenceOutputPort,
  shippingProfilePersistenceOutputPortIdentifier,
} from '../ports/ShippingProfilePersistenceOutputPort.js';

@QueryHandler({
  query: ShippingProfileFindQuery,
})
@injectable()
export class ShippingProfileFindQueryHandler implements CqrsQueryHandler<
  ShippingProfileFindQuery,
  ShippingProfile[]
> {
  readonly #shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort;

  constructor(
    @inject(shippingProfilePersistenceOutputPortIdentifier)
    shippingProfilePersistenceOutputPort: ShippingProfilePersistenceOutputPort,
  ) {
    this.#shippingProfilePersistenceOutputPort =
      shippingProfilePersistenceOutputPort;
  }

  public async handle(
    query: ShippingProfileFindQuery,
  ): Promise<ShippingProfile[]> {
    if (!isValidFindQuery(query)) {
      throw new FulfillmentFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#shippingProfilePersistenceOutputPort.findMany(
      new ShippingProfileFindQuery({
        filters: {
          ...query.filters,
          ids,
          nameLike: query.filters.nameLike?.trim(),
          storeIds,
        },
        pagination: query.pagination,
      }),
    );
  }
}
