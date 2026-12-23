import { type Price } from '../../domain/models/Price.js';
import { CreateManyPriceSetCommand } from '../models/CreateManyPriceSetCommand.js';
import { type CreatePriceCommand } from '../models/CreatePriceCommand.js';
import { PriceFixtures } from './PriceFixtures.js';
import { PriceSetFixtures } from './PriceSetFixtures.js';

export class CreateManyPriceSetCommandFixtures {
  public static get any(): CreateManyPriceSetCommand {
    return new CreateManyPriceSetCommand([
      {
        id: PriceSetFixtures.any.id,
        prices: [
          CreateManyPriceSetCommandFixtures.#toCreatePriceCommand(
            PriceFixtures.any,
          ),
          CreateManyPriceSetCommandFixtures.#toCreatePriceCommand(
            PriceFixtures.withCurrencyCodeEur,
          ),
        ],
      },
      {
        id: PriceSetFixtures.another.id,
        prices: [],
      },
    ]);
  }

  public static get withNoPrices(): CreateManyPriceSetCommand {
    return new CreateManyPriceSetCommand([
      {
        id: PriceSetFixtures.any.id,
        prices: [],
      },
    ]);
  }

  public static get withNoPriceSets(): CreateManyPriceSetCommand {
    return new CreateManyPriceSetCommand([]);
  }

  public static get withPriceWithValueNegative(): CreateManyPriceSetCommand {
    return new CreateManyPriceSetCommand([
      ...CreateManyPriceSetCommandFixtures.withNoPrices.priceSets,
      {
        id: PriceSetFixtures.another.id,
        prices: [
          CreateManyPriceSetCommandFixtures.#toCreatePriceCommand({
            ...PriceFixtures.withValueNegative,
            priceSetId: PriceSetFixtures.another.id,
          }),
        ],
      },
    ]);
  }

  static #toCreatePriceCommand(price: Price): CreatePriceCommand {
    return {
      currencyCode: price.currencyCode,
      decimals: price.decimals,
      id: price.id,
      priceSetId: price.priceSetId,
      value: price.value,
    };
  }
}
