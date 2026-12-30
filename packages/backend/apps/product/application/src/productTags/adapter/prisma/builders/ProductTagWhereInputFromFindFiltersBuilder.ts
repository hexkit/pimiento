import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import {
  buildTextFilter,
  type TextFilter,
} from '../../../../prisma/adapter/calculations/buildTextFilter.js';
import { type ProductTagFindFilters } from '../../../application/models/ProductTagFindFilters.js';

export class ProductTagWhereInputFromFindFiltersBuilder implements Builder<
  Prisma.ProductTagWhereInput,
  [ProductTagFindFilters]
> {
  public build(filters: ProductTagFindFilters): Prisma.ProductTagWhereInput {
    const where: Prisma.ProductTagWhereInput = {};
    const valueFilter: TextFilter | undefined = buildTextFilter({
      contains: filters.valueLike,
      equals: filters.value,
    });

    if (filters.ids !== undefined) {
      where.id = {
        in: [...filters.ids],
      };
    }

    if (valueFilter !== undefined) {
      where.value = valueFilter;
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
