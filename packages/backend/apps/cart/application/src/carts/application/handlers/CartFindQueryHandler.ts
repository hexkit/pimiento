import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type Cart } from '../../domain/models/Cart.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { isValidCartPagination } from '../calculations/isValidCartPagination.js';
import { type CartFindFilters } from '../models/CartFindFilters.js';
import { CartFindQuery } from '../models/CartFindQuery.js';
import { CartFindQueryInvalidError } from '../models/CartFindQueryInvalidError.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../ports/CartPersistenceOutputPort.js';
import { TaxedCartResolver } from '../services/TaxedCartResolver.js';

@QueryHandler({
  query: CartFindQuery,
})
@injectable()
export class CartFindQueryHandler implements CqrsQueryHandler<
  CartFindQuery,
  ResolvedCart[]
> {
  readonly #taxedTaxedCartResolver: TaxedCartResolver;
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;

  constructor(
    @inject(TaxedCartResolver)
    taxedTaxedCartResolver: TaxedCartResolver,
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
  ) {
    this.#taxedTaxedCartResolver = taxedTaxedCartResolver;
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
  }

  public async handle(query: CartFindQuery): Promise<ResolvedCart[]> {
    if (!isValidCartPagination(query.pagination)) {
      throw new CartFindQueryInvalidError();
    }

    const filters: CartFindFilters = {
      ids: filterUuids(query.filters.ids),
      isCompleted: query.filters.isCompleted,
      storeIds: filterUuids(query.filters.storeIds),
      userIds: filterUuids(query.filters.userIds),
    };

    if (
      [filters.ids, filters.storeIds, filters.userIds].some(
        (ids: readonly string[] | undefined): boolean => ids?.length === 0,
      )
    ) {
      return [];
    }

    const deadline: Date = buildDeadline();
    const carts: Cart[] = await this.#cartPersistenceOutputPort.findMany(
      new CartFindQuery({ filters, pagination: query.pagination }),
    );

    return this.#taxedTaxedCartResolver.resolveMany(carts, deadline);
  }
}
