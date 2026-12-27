import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { TaxFindQueryInvalidError } from '../../../finds/application/models/TaxFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type TaxRule } from '../../domain/models/TaxRule.js';
import { type TaxRuleFindFilters } from '../models/TaxRuleFindFilters.js';
import { TaxRuleFindQuery } from '../models/TaxRuleFindQuery.js';
import {
  type TaxRulePersistenceOutputPort,
  taxRulePersistenceOutputPortIdentifier,
} from '../ports/TaxRulePersistenceOutputPort.js';

@QueryHandler({
  query: TaxRuleFindQuery,
})
@injectable()
export class TaxRuleFindQueryHandler implements CqrsQueryHandler<
  TaxRuleFindQuery,
  TaxRule[]
> {
  readonly #taxRulePersistenceOutputPort: TaxRulePersistenceOutputPort;

  constructor(
    @inject(taxRulePersistenceOutputPortIdentifier)
    taxRulePersistenceOutputPort: TaxRulePersistenceOutputPort,
  ) {
    this.#taxRulePersistenceOutputPort = taxRulePersistenceOutputPort;
  }

  public async handle(query: TaxRuleFindQuery): Promise<TaxRule[]> {
    if (!isValidFindQuery(query)) {
      throw new TaxFindQueryInvalidError();
    }

    const filters: TaxRuleFindFilters = {
      ids: filterUuids(query.filters.ids),
      storeIds: filterUuids(query.filters.storeIds),
      taxIds: filterUuids(query.filters.taxIds),
    };

    if (
      filters.ids?.length === 0 ||
      filters.storeIds?.length === 0 ||
      filters.taxIds?.length === 0
    ) {
      return [];
    }

    return this.#taxRulePersistenceOutputPort.findMany(
      new TaxRuleFindQuery({ filters, pagination: query.pagination }),
    );
  }
}
