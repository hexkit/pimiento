import { type Price } from '../../domain/models/Price.js';
import { type CreatePriceCommand } from '../models/CreatePriceCommand.js';
import { UpdatePriceSetCommand } from '../models/UpdatePriceSetCommand.js';
import { PriceFixtures } from './PriceFixtures.js';
import { PriceSetFixtures } from './PriceSetFixtures.js';

export class UpdatePriceSetCommandFixtures {
  public static get any(): UpdatePriceSetCommand {
    return new UpdatePriceSetCommand({
      id: PriceSetFixtures.any.id,
      prices: [
        UpdatePriceSetCommandFixtures.#toCreatePriceCommand(PriceFixtures.any),
      ],
    });
  }

  public static get withNoPrices(): UpdatePriceSetCommand {
    return new UpdatePriceSetCommand({
      id: PriceSetFixtures.any.id,
      prices: [],
    });
  }

  public static get withPriceWithValueNegative(): UpdatePriceSetCommand {
    return new UpdatePriceSetCommand({
      id: PriceSetFixtures.any.id,
      prices: [
        UpdatePriceSetCommandFixtures.#toCreatePriceCommand(
          PriceFixtures.withValueNegative,
        ),
      ],
    });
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
