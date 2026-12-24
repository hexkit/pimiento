import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { isValidPriceRegionFindQuery } from '../calculations/isValidPriceRegionFindQuery.js';
import { PriceRegionFindQuery } from '../models/PriceRegionFindQuery.js';
import { PriceRegionFindQueryInvalidError } from '../models/PriceRegionFindQueryInvalidError.js';
import {
  type PriceRegionPersistenceOutputPort,
  priceRegionPersistenceOutputPortIdentifier,
} from '../ports/PriceRegionPersistenceOutputPort.js';

@QueryHandler({
  query: PriceRegionFindQuery,
})
@injectable()
export class PriceRegionFindQueryHandler implements CqrsQueryHandler<
  PriceRegionFindQuery,
  PriceRegion[]
> {
  readonly #priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort;

  constructor(
    @inject(priceRegionPersistenceOutputPortIdentifier)
    priceRegionPersistenceOutputPort: PriceRegionPersistenceOutputPort,
  ) {
    this.#priceRegionPersistenceOutputPort = priceRegionPersistenceOutputPort;
  }

  public async handle(query: PriceRegionFindQuery): Promise<PriceRegion[]> {
    if (!isValidPriceRegionFindQuery(query)) {
      throw new PriceRegionFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#priceRegionPersistenceOutputPort.findMany(
      new PriceRegionFindQuery({
        filters: { ids, storeIds },
        pagination: query.pagination,
      }),
    );
  }
}
