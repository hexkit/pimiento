import { CreateManyPriceRegionCommand } from '../models/CreateManyPriceRegionCommand.js';
import { type CreatePriceRegionCommand } from '../models/CreatePriceRegionCommand.js';
import { PriceRegionCountryFixtures } from './PriceRegionCountryFixtures.js';
import { PriceRegionFixtures } from './PriceRegionFixtures.js';

export class CreateManyPriceRegionCommandFixtures {
  public static get any(): CreateManyPriceRegionCommand {
    return new CreateManyPriceRegionCommand([
      CreateManyPriceRegionCommandFixtures.#anyPriceRegion,
      {
        countries: [],
        currencyCode: PriceRegionFixtures.another.currencyCode,
        id: PriceRegionFixtures.another.id,
        name: PriceRegionFixtures.another.name,
        pricesIncludeTax: PriceRegionFixtures.another.pricesIncludeTax,
        storeId: PriceRegionFixtures.another.storeId,
      },
    ]);
  }

  public static get withCountryCodeUnassigned(): CreateManyPriceRegionCommand {
    return new CreateManyPriceRegionCommand([
      {
        ...CreateManyPriceRegionCommandFixtures.#anyPriceRegion,
        countries: [PriceRegionCountryFixtures.withCountryCodeUnassigned],
      },
    ]);
  }

  public static get withCurrencyCodeUppercase(): CreateManyPriceRegionCommand {
    return new CreateManyPriceRegionCommand([
      {
        ...CreateManyPriceRegionCommandFixtures.#anyPriceRegion,
        currencyCode: 'EUR',
      },
    ]);
  }

  public static get withNoCountries(): CreateManyPriceRegionCommand {
    return new CreateManyPriceRegionCommand([
      {
        ...CreateManyPriceRegionCommandFixtures.#anyPriceRegion,
        countries: [],
      },
    ]);
  }

  public static get withNoPriceRegions(): CreateManyPriceRegionCommand {
    return new CreateManyPriceRegionCommand([]);
  }

  public static get withStoreIdUppercase(): CreateManyPriceRegionCommand {
    return new CreateManyPriceRegionCommand([
      {
        ...CreateManyPriceRegionCommandFixtures.#anyPriceRegion,
        storeId: PriceRegionFixtures.any.storeId.toUpperCase(),
      },
    ]);
  }

  static get #anyPriceRegion(): CreatePriceRegionCommand {
    return {
      countries: [
        PriceRegionCountryFixtures.any,
        PriceRegionCountryFixtures.withCountryCodeFr,
      ],
      currencyCode: PriceRegionFixtures.any.currencyCode,
      id: PriceRegionFixtures.any.id,
      name: PriceRegionFixtures.any.name,
      pricesIncludeTax: PriceRegionFixtures.any.pricesIncludeTax,
      storeId: PriceRegionFixtures.any.storeId,
    };
  }
}
