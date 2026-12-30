import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import {
  buildTextFilter,
  type TextFilter,
} from '../../../../prisma/adapter/calculations/buildTextFilter.js';
import { type ProductCategoryFindFilters } from '../../../application/models/ProductCategoryFindFilters.js';

export class ProductCategoryWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductCategoryWhereInput,
  [ProductCategoryFindFilters]
> {
  public build(
    filters: ProductCategoryFindFilters,
  ): Prisma.ProductCategoryWhereInput {
    const where: Prisma.ProductCategoryWhereInput = {};
    const nameFilter: TextFilter | undefined = buildTextFilter({
      contains: filters.nameLike,
      equals: filters.name,
    });

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (nameFilter !== undefined) {
      where.name = nameFilter;
    }

    if (filters.parentCategoryIds !== undefined) {
      where.parent_category_id = {
        in: [...filters.parentCategoryIds],
      };
    }

    if (filters.productIds !== undefined) {
      where.products = {
        some: { product_id: { in: [...filters.productIds] } },
      };
    }

    if (filters.storeIds !== undefined) {
      where.store_id = {
        in: [...filters.storeIds],
      };
    }

    return where;
  }
}
