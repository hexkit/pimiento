import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { indexBy } from '../../../collections/domain/calculations/indexBy.js';
import {
  type FulfillmentDirectoryOutputPort,
  fulfillmentDirectoryOutputPortIdentifier,
} from '../../../fulfillment/application/ports/FulfillmentDirectoryOutputPort.js';
import { type StockLocation } from '../../../fulfillment/domain/models/StockLocation.js';
import {
  type TaxCalculationOutputPort,
  taxCalculationOutputPortIdentifier,
} from '../../../taxes/application/ports/TaxCalculationOutputPort.js';
import { type TaxableOrder } from '../../../taxes/domain/models/TaxableOrder.js';
import { type TaxCalculation } from '../../../taxes/domain/models/TaxCalculation.js';
import { TaxCalculationType } from '../../../taxes/domain/models/TaxCalculationType.js';
import { applyTaxes } from '../../domain/calculations/applyTaxes.js';
import { buildTaxableOrder } from '../../domain/calculations/buildTaxableOrder.js';
import { hasCartIssues } from '../../domain/calculations/hasCartIssues.js';
import { type Cart } from '../../domain/models/Cart.js';
import { type ResolvedCart } from '../../domain/models/ResolvedCart.js';
import { type ResolvedCartShippingMethod } from '../../domain/models/ResolvedCartShippingMethod.js';
import { buildUtcDate } from '../calculations/buildUtcDate.js';
import { CartResolver } from './CartResolver.js';

/** Resolves carts, and calculates the taxes of the open ones without issues. */
@injectable()
export class TaxedCartResolver {
  readonly #cartResolver: CartResolver;
  readonly #fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort;
  readonly #taxCalculationOutputPort: TaxCalculationOutputPort;

  constructor(
    @inject(CartResolver)
    cartResolver: CartResolver,
    @inject(fulfillmentDirectoryOutputPortIdentifier)
    fulfillmentDirectoryOutputPort: FulfillmentDirectoryOutputPort,
    @inject(taxCalculationOutputPortIdentifier)
    taxCalculationOutputPort: TaxCalculationOutputPort,
  ) {
    this.#cartResolver = cartResolver;
    this.#fulfillmentDirectoryOutputPort = fulfillmentDirectoryOutputPort;
    this.#taxCalculationOutputPort = taxCalculationOutputPort;
  }

  public async resolveMany(
    carts: readonly Cart[],
    deadline: Date,
  ): Promise<ResolvedCart[]> {
    const resolvedCarts: ResolvedCart[] = await this.#cartResolver.resolveMany(
      carts,
      deadline,
    );
    const readyCarts: ResolvedCart[] = resolvedCarts.filter(
      (cart: ResolvedCart): boolean =>
        cart.completedAt === null && !hasCartIssues(cart),
    );

    if (readyCarts.length === 0) {
      return resolvedCarts;
    }

    const stockLocationById: Map<string, StockLocation> =
      await this.#findStockLocations(readyCarts, deadline);
    const taxedOn: string = buildUtcDate(new Date());
    const taxedCartById: Map<string, ResolvedCart> = indexBy(
      await Promise.all(
        readyCarts.map(async (cart: ResolvedCart): Promise<ResolvedCart> =>
          this.#calculateTaxes(
            this.#setOrigins(cart, stockLocationById),
            taxedOn,
            deadline,
          ),
        ),
      ),
      (cart: ResolvedCart): string => cart.id,
    );

    return resolvedCarts.map(
      (cart: ResolvedCart): ResolvedCart => taxedCartById.get(cart.id) ?? cart,
    );
  }

  public async resolveOne(cart: Cart, deadline: Date): Promise<ResolvedCart> {
    const [resolvedCart]: ResolvedCart[] = await this.resolveMany(
      [cart],
      deadline,
    );

    return resolvedCart as ResolvedCart;
  }

  async #calculateTaxes(
    cart: ResolvedCart,
    taxedOn: string,
    deadline: Date,
  ): Promise<ResolvedCart> {
    const taxableOrder: TaxableOrder | null = buildTaxableOrder(cart, taxedOn);
    const calculation: TaxCalculation =
      taxableOrder === null
        ? { type: TaxCalculationType.unknown }
        : await this.#taxCalculationOutputPort.calculate(
            taxableOrder,
            deadline,
          );

    return applyTaxes(cart, calculation, taxedOn);
  }

  async #findStockLocations(
    carts: readonly ResolvedCart[],
    deadline: Date,
  ): Promise<Map<string, StockLocation>> {
    return indexBy(
      await this.#fulfillmentDirectoryOutputPort.findStockLocations(
        [
          ...new Set<string>(
            carts.flatMap((cart: ResolvedCart): string[] =>
              cart.shippingMethods.flatMap(
                ({ stockLocationId }: ResolvedCartShippingMethod): string[] =>
                  stockLocationId === null ? [] : [stockLocationId],
              ),
            ),
          ),
        ],
        [
          ...new Set<string>(
            carts.map((cart: ResolvedCart): string => cart.storeId),
          ),
        ],
        deadline,
      ),
      (stockLocation: StockLocation): string => stockLocation.id,
    );
  }

  #setOrigins(
    cart: ResolvedCart,
    stockLocationById: ReadonlyMap<string, StockLocation>,
  ): ResolvedCart {
    return {
      ...cart,
      shippingMethods: cart.shippingMethods.map(
        (
          shippingMethod: ResolvedCartShippingMethod,
        ): ResolvedCartShippingMethod => ({
          ...shippingMethod,
          originAddress:
            shippingMethod.stockLocationId === null
              ? null
              : (stockLocationById.get(shippingMethod.stockLocationId)
                  ?.address ?? null),
        }),
      ),
    };
  }
}
