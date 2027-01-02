import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { indexBy } from '../../../collections/domain/calculations/indexBy.js';
import { type CountryCurrency } from '../../domain/models/CountryCurrency.js';
import { type Currency } from '../../domain/models/Currency.js';
import { type PriceRegion } from '../../domain/models/PriceRegion.js';
import { type PriceRegionCountry } from '../../domain/models/PriceRegionCountry.js';
import { type StoreCountry } from '../../domain/models/StoreCountry.js';
import { StoreCountryCurrencies } from '../../domain/models/StoreCountryCurrencies.js';
import {
  type PriceDirectoryOutputPort,
  priceDirectoryOutputPortIdentifier,
} from '../ports/PriceDirectoryOutputPort.js';

@injectable()
export class CountryCurrencyFinder {
  readonly #priceDirectoryOutputPort: PriceDirectoryOutputPort;

  constructor(
    @inject(priceDirectoryOutputPortIdentifier)
    priceDirectoryOutputPort: PriceDirectoryOutputPort,
  ) {
    this.#priceDirectoryOutputPort = priceDirectoryOutputPort;
  }

  public async findMany(
    storeCountries: readonly StoreCountry[],
    deadline: Date,
  ): Promise<StoreCountryCurrencies> {
    const priceRegionCountries: PriceRegionCountry[] =
      await this.#priceDirectoryOutputPort.findPriceRegionCountries(
        this.#listDistinct(
          storeCountries,
          ({ countryCode }: StoreCountry): string => countryCode,
        ),
        this.#listDistinct(
          storeCountries,
          ({ storeId }: StoreCountry): string => storeId,
        ),
        deadline,
      );
    const priceRegions: PriceRegion[] =
      await this.#priceDirectoryOutputPort.findPriceRegions(
        this.#listDistinct(
          priceRegionCountries,
          ({ regionId }: PriceRegionCountry): string => regionId,
        ),
        deadline,
      );
    const currencies: Currency[] =
      await this.#priceDirectoryOutputPort.findCurrencies(
        this.#listDistinct(
          priceRegions,
          ({ currencyCode }: PriceRegion): string => currencyCode,
        ),
        deadline,
      );

    return this.#buildStoreCountryCurrencies(
      priceRegionCountries,
      priceRegions,
      currencies,
    );
  }

  public async findOne(
    storeCountry: StoreCountry,
    deadline: Date,
  ): Promise<CountryCurrency | null> {
    const storeCountryCurrencies: StoreCountryCurrencies = await this.findMany(
      [storeCountry],
      deadline,
    );

    return storeCountryCurrencies.find(storeCountry);
  }

  #buildStoreCountryCurrencies(
    priceRegionCountries: readonly PriceRegionCountry[],
    priceRegions: readonly PriceRegion[],
    currencies: readonly Currency[],
  ): StoreCountryCurrencies {
    const priceRegionById: Map<string, PriceRegion> = indexBy(
      priceRegions,
      ({ id }: PriceRegion): string => id,
    );
    const currencyByCode: Map<string, Currency> = indexBy(
      currencies,
      ({ code }: Currency): string => code,
    );
    const storeCountryCurrencies: StoreCountryCurrencies =
      new StoreCountryCurrencies();

    for (const { countryCode, regionId } of priceRegionCountries) {
      const priceRegion: PriceRegion | undefined =
        priceRegionById.get(regionId);
      const currency: Currency | undefined =
        priceRegion === undefined
          ? undefined
          : currencyByCode.get(priceRegion.currencyCode);

      if (priceRegion !== undefined && currency !== undefined) {
        storeCountryCurrencies.set(
          { countryCode, storeId: priceRegion.storeId },
          { ...currency, pricesIncludeTax: priceRegion.pricesIncludeTax },
        );
      }
    }

    return storeCountryCurrencies;
  }

  #listDistinct<TItem>(
    items: readonly TItem[],
    readValue: (item: TItem) => string,
  ): string[] {
    return [...new Set<string>(items.map(readValue))];
  }
}
