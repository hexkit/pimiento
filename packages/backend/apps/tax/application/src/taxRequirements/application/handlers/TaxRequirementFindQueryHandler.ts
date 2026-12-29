import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { TaxFindQueryInvalidError } from '../../../finds/application/models/TaxFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type TaxRequirement } from '../../domain/models/TaxRequirement.js';
import { type TaxRequirementFindFilters } from '../models/TaxRequirementFindFilters.js';
import { TaxRequirementFindQuery } from '../models/TaxRequirementFindQuery.js';
import {
  type TaxRequirementPersistenceOutputPort,
  taxRequirementPersistenceOutputPortIdentifier,
} from '../ports/TaxRequirementPersistenceOutputPort.js';

@QueryHandler({
  query: TaxRequirementFindQuery,
})
@injectable()
export class TaxRequirementFindQueryHandler implements CqrsQueryHandler<
  TaxRequirementFindQuery,
  TaxRequirement[]
> {
  readonly #taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort;

  constructor(
    @inject(taxRequirementPersistenceOutputPortIdentifier)
    taxRequirementPersistenceOutputPort: TaxRequirementPersistenceOutputPort,
  ) {
    this.#taxRequirementPersistenceOutputPort =
      taxRequirementPersistenceOutputPort;
  }

  public async handle(
    query: TaxRequirementFindQuery,
  ): Promise<TaxRequirement[]> {
    if (!isValidFindQuery(query)) {
      throw new TaxFindQueryInvalidError();
    }

    const filters: TaxRequirementFindFilters = {
      ids: filterUuids(query.filters.ids),
      nameLike: query.filters.nameLike?.trim(),
      storeIds: filterUuids(query.filters.storeIds),
    };

    if (filters.ids?.length === 0 || filters.storeIds?.length === 0) {
      return [];
    }

    return this.#taxRequirementPersistenceOutputPort.findMany(
      new TaxRequirementFindQuery({ filters, pagination: query.pagination }),
    );
  }
}
