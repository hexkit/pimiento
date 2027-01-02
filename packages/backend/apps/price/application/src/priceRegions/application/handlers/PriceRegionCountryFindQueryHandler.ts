import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';
import { isValidPriceRegionCountryFindQuery } from '../calculations/isValidPriceRegionCountryFindQuery.js';
import { PriceRegionCountryFindQuery } from '../models/PriceRegionCountryFindQuery.js';
import { PriceRegionFindQueryInvalidError } from '../models/PriceRegionFindQueryInvalidError.js';
import {
  type PriceRegionCountryPersistenceOutputPort,
  priceRegionCountryPersistenceOutputPortIdentifier,
} from '../ports/PriceRegionCountryPersistenceOutputPort.js';

@QueryHandler({
  query: PriceRegionCountryFindQuery,
})
@injectable()
export class PriceRegionCountryFindQueryHandler implements CqrsQueryHandler<
  PriceRegionCountryFindQuery,
  PriceRegionCountry[]
> {
  readonly #priceRegionCountryPersistenceOutputPort: PriceRegionCountryPersistenceOutputPort;

  constructor(
    @inject(priceRegionCountryPersistenceOutputPortIdentifier)
    priceRegionCountryPersistenceOutputPort: PriceRegionCountryPersistenceOutputPort,
  ) {
    this.#priceRegionCountryPersistenceOutputPort =
      priceRegionCountryPersistenceOutputPort;
  }

  public async handle(
    query: PriceRegionCountryFindQuery,
  ): Promise<PriceRegionCountry[]> {
    if (!isValidPriceRegionCountryFindQuery(query)) {
      throw new PriceRegionFindQueryInvalidError();
    }

    const regionIds: string[] | undefined = filterUuids(
      query.filters.regionIds,
    );

    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (regionIds?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#priceRegionCountryPersistenceOutputPort.findMany(
      new PriceRegionCountryFindQuery({
        filters: {
          countryCodes: query.filters.countryCodes,
          regionIds,
          storeIds,
        },
        pagination: query.pagination,
      }),
    );
  }
}
