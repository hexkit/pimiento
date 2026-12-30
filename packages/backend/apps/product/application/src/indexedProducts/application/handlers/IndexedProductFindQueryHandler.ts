import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type IndexedProduct } from '../../domain/models/IndexedProduct.js';
import { isValidIndexedProductFindQuery } from '../calculations/isValidIndexedProductFindQuery.js';
import { IndexedProductFindQuery } from '../models/IndexedProductFindQuery.js';
import {
  type IndexedProductPersistenceOutputPort,
  indexedProductPersistenceOutputPortIdentifier,
} from '../ports/IndexedProductPersistenceOutputPort.js';

@QueryHandler({
  query: IndexedProductFindQuery,
})
@injectable()
export class IndexedProductFindQueryHandler implements CqrsQueryHandler<
  IndexedProductFindQuery,
  IndexedProduct[]
> {
  readonly #indexedProductPersistenceOutputPort: IndexedProductPersistenceOutputPort;

  constructor(
    @inject(indexedProductPersistenceOutputPortIdentifier)
    indexedProductPersistenceOutputPort: IndexedProductPersistenceOutputPort,
  ) {
    this.#indexedProductPersistenceOutputPort =
      indexedProductPersistenceOutputPort;
  }

  public async handle(
    query: IndexedProductFindQuery,
  ): Promise<IndexedProduct[]> {
    if (!isValidIndexedProductFindQuery(query)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = this.#normalizeIds(query.filters.ids);
    const storeIds: string[] | undefined = this.#normalizeIds(
      query.filters.storeIds,
    );

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#indexedProductPersistenceOutputPort.findMany(
      new IndexedProductFindQuery({
        filters: {
          ...query.filters,
          ids,
          storeIds,
          text: this.#normalizeText(query.filters.text),
        },
        pagination: query.pagination,
        sort: query.sort,
      }),
    );
  }

  #normalizeIds(ids: readonly string[] | undefined): string[] | undefined {
    return filterUuids(ids)?.map((id: string): string => id.toLowerCase());
  }

  #normalizeText(text: string | undefined): string | undefined {
    const trimmedText: string | undefined = text?.trim();

    return trimmedText === '' ? undefined : trimmedText;
  }
}
