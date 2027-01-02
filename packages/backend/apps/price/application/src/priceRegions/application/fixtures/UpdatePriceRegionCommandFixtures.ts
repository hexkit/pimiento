import { UpdatePriceRegionCommand } from '../models/UpdatePriceRegionCommand.js';
import { PriceRegionCountryFixtures } from './PriceRegionCountryFixtures.js';
import { PriceRegionFixtures } from './PriceRegionFixtures.js';

export class UpdatePriceRegionCommandFixtures {
  public static get any(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand(
      UpdatePriceRegionCommandFixtures.#anyProperties,
    );
  }

  public static get withCountriesOutOfOrder(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      countries: [
        PriceRegionCountryFixtures.withCountryCodeFr,
        PriceRegionCountryFixtures.any,
      ],
    });
  }

  public static get withCountryCodeUnassigned(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      countries: [PriceRegionCountryFixtures.withCountryCodeUnassigned],
    });
  }

  public static get withCurrencyCodeUppercase(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      currencyCode: 'EUR',
    });
  }

  public static get withIdMalformed(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      id: 'not-a-uuid',
    });
  }

  public static get withNoCountries(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      countries: [],
    });
  }

  public static get withOnlyCountries(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      currencyCode: undefined,
      name: undefined,
      pricesIncludeTax: undefined,
    });
  }

  public static get withOnlyCurrencyCode(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      countries: undefined,
      name: undefined,
      pricesIncludeTax: undefined,
    });
  }

  public static get withOnlyName(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      countries: undefined,
      currencyCode: undefined,
      pricesIncludeTax: undefined,
    });
  }

  public static get withOnlyPricesIncludeTax(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      countries: undefined,
      currencyCode: undefined,
      name: undefined,
      pricesIncludeTax: false,
    });
  }

  public static get withStoreIdMalformed(): UpdatePriceRegionCommand {
    return new UpdatePriceRegionCommand({
      ...UpdatePriceRegionCommandFixtures.#anyProperties,
      storeId: 'not-a-uuid',
    });
  }

  static get #anyProperties(): Pick<
    UpdatePriceRegionCommand,
    | 'countries'
    | 'currencyCode'
    | 'id'
    | 'name'
    | 'pricesIncludeTax'
    | 'storeId'
  > {
    return {
      countries: [PriceRegionCountryFixtures.any],
      currencyCode: PriceRegionFixtures.any.currencyCode,
      id: PriceRegionFixtures.any.id,
      name: PriceRegionFixtures.any.name,
      pricesIncludeTax: PriceRegionFixtures.any.pricesIncludeTax,
      storeId: PriceRegionFixtures.any.storeId,
    };
  }
}
