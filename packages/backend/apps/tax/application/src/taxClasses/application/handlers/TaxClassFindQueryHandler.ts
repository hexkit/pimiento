import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { TaxFindQueryInvalidError } from '../../../finds/application/models/TaxFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type TaxClass } from '../../domain/models/TaxClass.js';
import { type TaxClassFindFilters } from '../models/TaxClassFindFilters.js';
import { TaxClassFindQuery } from '../models/TaxClassFindQuery.js';
import {
  type TaxClassPersistenceOutputPort,
  taxClassPersistenceOutputPortIdentifier,
} from '../ports/TaxClassPersistenceOutputPort.js';

@QueryHandler({
  query: TaxClassFindQuery,
})
@injectable()
export class TaxClassFindQueryHandler implements CqrsQueryHandler<
  TaxClassFindQuery,
  TaxClass[]
> {
  readonly #taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort;

  constructor(
    @inject(taxClassPersistenceOutputPortIdentifier)
    taxClassPersistenceOutputPort: TaxClassPersistenceOutputPort,
  ) {
    this.#taxClassPersistenceOutputPort = taxClassPersistenceOutputPort;
  }

  public async handle(query: TaxClassFindQuery): Promise<TaxClass[]> {
    if (!isValidFindQuery(query)) {
      throw new TaxFindQueryInvalidError();
    }

    const filters: TaxClassFindFilters = {
      ids: filterUuids(query.filters.ids),
      nameLike: query.filters.nameLike?.trim(),
      storeIds: filterUuids(query.filters.storeIds),
    };

    if (filters.ids?.length === 0 || filters.storeIds?.length === 0) {
      return [];
    }

    return this.#taxClassPersistenceOutputPort.findMany(
      new TaxClassFindQuery({ filters, pagination: query.pagination }),
    );
  }
}
