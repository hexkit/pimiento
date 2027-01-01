import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import {
  buildPagination,
  isValidPagination,
  type Pagination,
} from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { CartFindQuery } from '../../../carts/application/models/CartFindQuery.js';
import { CartFindQueryInvalidError } from '../../../carts/application/models/CartFindQueryInvalidError.js';
import {
  type CartPersistenceOutputPort,
  cartPersistenceOutputPortIdentifier,
} from '../../../carts/application/ports/CartPersistenceOutputPort.js';
import { type Cart } from '../../../carts/domain/models/Cart.js';
import { buildDeadline } from '../../../deadlines/application/calculations/buildDeadline.js';
import { CountryCurrencyFinder } from '../../../prices/application/services/CountryCurrencyFinder.js';
import { type Currency } from '../../../prices/domain/models/Currency.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type CartShippingOption } from '../../domain/models/CartShippingOption.js';
import { type CartShippingOptionFindFilters } from '../models/CartShippingOptionFindFilters.js';
import { CartShippingOptionFindQuery } from '../models/CartShippingOptionFindQuery.js';
import { CartShippingOptionFinder } from '../services/CartShippingOptionFinder.js';

@QueryHandler({
  query: CartShippingOptionFindQuery,
})
@injectable()
export class CartShippingOptionFindQueryHandler implements CqrsQueryHandler<
  CartShippingOptionFindQuery,
  CartShippingOption[]
> {
  readonly #cartPersistenceOutputPort: CartPersistenceOutputPort;
  readonly #cartShippingOptionFinder: CartShippingOptionFinder;
  readonly #countryCurrencyFinder: CountryCurrencyFinder;

  constructor(
    @inject(cartPersistenceOutputPortIdentifier)
    cartPersistenceOutputPort: CartPersistenceOutputPort,
    @inject(CartShippingOptionFinder)
    cartShippingOptionFinder: CartShippingOptionFinder,
    @inject(CountryCurrencyFinder)
    countryCurrencyFinder: CountryCurrencyFinder,
  ) {
    this.#cartPersistenceOutputPort = cartPersistenceOutputPort;
    this.#cartShippingOptionFinder = cartShippingOptionFinder;
    this.#countryCurrencyFinder = countryCurrencyFinder;
  }

  public async handle(
    query: CartShippingOptionFindQuery,
  ): Promise<CartShippingOption[]> {
    const { cartId, ids, userId }: CartShippingOptionFindFilters =
      query.filters;

    if (
      cartId === '' ||
      userId === '' ||
      (query.pagination !== undefined && !isValidPagination(query.pagination))
    ) {
      throw new CartFindQueryInvalidError();
    }

    const shippingOptionIds: string[] | undefined = filterUuids(ids);

    if (!isUuid(cartId) || !isUuid(userId) || shippingOptionIds?.length === 0) {
      return [];
    }

    return this.#paginate(
      await this.#findMany(cartId, userId, shippingOptionIds),
      query.pagination,
    );
  }

  async #findMany(
    cartId: string,
    userId: string,
    ids: readonly string[] | undefined,
  ): Promise<CartShippingOption[]> {
    const deadline: Date = buildDeadline();
    const cart: Cart | null = await this.#cartPersistenceOutputPort.findOne(
      new CartFindQuery({
        filters: { ids: [cartId], isCompleted: false, userIds: [userId] },
        pagination: buildPagination({}),
      }),
    );

    if (cart === null) {
      return [];
    }

    const currency: Currency | null = await this.#countryCurrencyFinder.findOne(
      cart,
      deadline,
    );

    return currency === null
      ? []
      : this.#cartShippingOptionFinder.find(cart, currency, ids, deadline);
  }

  #paginate(
    cartShippingOptions: CartShippingOption[],
    pagination: Pagination | undefined,
  ): CartShippingOption[] {
    if (pagination === undefined) {
      return cartShippingOptions;
    }

    const start: number = (pagination.page - 1) * pagination.pageSize;

    return cartShippingOptions.slice(start, start + pagination.pageSize);
  }
}
