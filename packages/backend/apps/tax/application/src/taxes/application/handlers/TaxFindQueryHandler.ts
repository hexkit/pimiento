import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { TaxFindQueryInvalidError } from '../../../finds/application/models/TaxFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type Tax } from '../../domain/models/Tax.js';
import { type TaxFindFilters } from '../models/TaxFindFilters.js';
import { TaxFindQuery } from '../models/TaxFindQuery.js';
import {
  type TaxPersistenceOutputPort,
  taxPersistenceOutputPortIdentifier,
} from '../ports/TaxPersistenceOutputPort.js';

@QueryHandler({
  query: TaxFindQuery,
})
@injectable()
export class TaxFindQueryHandler implements CqrsQueryHandler<
  TaxFindQuery,
  Tax[]
> {
  readonly #taxPersistenceOutputPort: TaxPersistenceOutputPort;

  constructor(
    @inject(taxPersistenceOutputPortIdentifier)
    taxPersistenceOutputPort: TaxPersistenceOutputPort,
  ) {
    this.#taxPersistenceOutputPort = taxPersistenceOutputPort;
  }

  public async handle(query: TaxFindQuery): Promise<Tax[]> {
    if (!isValidFindQuery(query)) {
      throw new TaxFindQueryInvalidError();
    }

    const filters: TaxFindFilters = {
      ids: filterUuids(query.filters.ids),
      nameLike: query.filters.nameLike?.trim(),
      storeIds: filterUuids(query.filters.storeIds),
      taxZoneIds: filterUuids(query.filters.taxZoneIds),
    };

    if (
      filters.ids?.length === 0 ||
      filters.storeIds?.length === 0 ||
      filters.taxZoneIds?.length === 0
    ) {
      return [];
    }

    return this.#taxPersistenceOutputPort.findMany(
      new TaxFindQuery({ filters, pagination: query.pagination }),
    );
  }
}
