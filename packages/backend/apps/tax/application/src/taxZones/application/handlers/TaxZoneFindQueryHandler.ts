import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { TaxFindQueryInvalidError } from '../../../finds/application/models/TaxFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type TaxZone } from '../../domain/models/TaxZone.js';
import { type TaxZoneFindFilters } from '../models/TaxZoneFindFilters.js';
import { TaxZoneFindQuery } from '../models/TaxZoneFindQuery.js';
import {
  type TaxZonePersistenceOutputPort,
  taxZonePersistenceOutputPortIdentifier,
} from '../ports/TaxZonePersistenceOutputPort.js';

@QueryHandler({
  query: TaxZoneFindQuery,
})
@injectable()
export class TaxZoneFindQueryHandler implements CqrsQueryHandler<
  TaxZoneFindQuery,
  TaxZone[]
> {
  readonly #taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort;

  constructor(
    @inject(taxZonePersistenceOutputPortIdentifier)
    taxZonePersistenceOutputPort: TaxZonePersistenceOutputPort,
  ) {
    this.#taxZonePersistenceOutputPort = taxZonePersistenceOutputPort;
  }

  public async handle(query: TaxZoneFindQuery): Promise<TaxZone[]> {
    if (!isValidFindQuery(query)) {
      throw new TaxFindQueryInvalidError();
    }

    const filters: TaxZoneFindFilters = {
      ids: filterUuids(query.filters.ids),
      nameLike: query.filters.nameLike?.trim(),
      storeIds: filterUuids(query.filters.storeIds),
    };

    if (filters.ids?.length === 0 || filters.storeIds?.length === 0) {
      return [];
    }

    return this.#taxZonePersistenceOutputPort.findMany(
      new TaxZoneFindQuery({ filters, pagination: query.pagination }),
    );
  }
}
