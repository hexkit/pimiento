import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { EffectiveTaxClassService } from '../../../productCategories/application/services/EffectiveTaxClassService.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ClassifiedProduct } from '../../domain/models/ClassifiedProduct.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../ports/ProductPersistenceOutputPort.js';

@QueryHandler({
  query: ProductFindQuery,
})
@injectable()
export class ProductFindQueryHandler implements CqrsQueryHandler<
  ProductFindQuery,
  ClassifiedProduct[]
> {
  readonly #effectiveTaxClassService: EffectiveTaxClassService;
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;

  constructor(
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(EffectiveTaxClassService)
    effectiveTaxClassService: EffectiveTaxClassService,
  ) {
    this.#effectiveTaxClassService = effectiveTaxClassService;
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
  }

  public async handle(query: ProductFindQuery): Promise<ClassifiedProduct[]> {
    if (!isValidFindQuery(query, query.filters.titleLike)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#effectiveTaxClassService.classifyProducts(
      await this.#productPersistenceOutputPort.findMany(
        new ProductFindQuery({
          filters: {
            ...query.filters,
            ids,
            storeIds,
            titleLike: query.filters.titleLike?.trim(),
          },
          pagination: query.pagination,
        }),
      ),
    );
  }
}
