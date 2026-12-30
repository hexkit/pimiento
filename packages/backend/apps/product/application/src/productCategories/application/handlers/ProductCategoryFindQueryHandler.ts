import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ProductCategoryWithAncestors } from '../../domain/models/ProductCategoryWithAncestors.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../ports/ProductCategoryPersistenceOutputPort.js';
import { EffectiveTaxClassService } from '../services/EffectiveTaxClassService.js';

@QueryHandler({
  query: ProductCategoryFindQuery,
})
@injectable()
export class ProductCategoryFindQueryHandler implements CqrsQueryHandler<
  ProductCategoryFindQuery,
  ProductCategoryWithAncestors[]
> {
  readonly #effectiveTaxClassService: EffectiveTaxClassService;
  readonly #productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
    @inject(EffectiveTaxClassService)
    effectiveTaxClassService: EffectiveTaxClassService,
  ) {
    this.#effectiveTaxClassService = effectiveTaxClassService;
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
  }

  public async handle(
    query: ProductCategoryFindQuery,
  ): Promise<ProductCategoryWithAncestors[]> {
    if (!isValidFindQuery(query, query.filters.nameLike)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const parentCategoryIds: string[] | undefined = filterUuids(
      query.filters.parentCategoryIds,
    );
    const productIds: string[] | undefined = filterUuids(
      query.filters.productIds,
    );
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (
      ids?.length === 0 ||
      parentCategoryIds?.length === 0 ||
      productIds?.length === 0 ||
      storeIds?.length === 0
    ) {
      return [];
    }

    return this.#effectiveTaxClassService.classifyProductCategories(
      await this.#productCategoryPersistenceOutputPort.findMany(
        new ProductCategoryFindQuery({
          filters: {
            ...query.filters,
            ids,
            name: query.filters.name?.trim(),
            nameLike: query.filters.nameLike?.trim(),
            parentCategoryIds,
            productIds,
            storeIds,
          },
          pagination: query.pagination,
        }),
      ),
    );
  }
}
