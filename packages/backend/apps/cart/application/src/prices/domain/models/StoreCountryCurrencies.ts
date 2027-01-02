import { type CountryCurrency } from './CountryCurrency.js';
import { type StoreCountry } from './StoreCountry.js';

/** The currency that each store has for each country it serves. */
export class StoreCountryCurrencies {
  readonly #currencyByKey: Map<string, CountryCurrency> = new Map<
    string,
    CountryCurrency
  >();

  public find(storeCountry: StoreCountry): CountryCurrency | null {
    return this.#currencyByKey.get(this.#buildKey(storeCountry)) ?? null;
  }

  public set(storeCountry: StoreCountry, currency: CountryCurrency): void {
    this.#currencyByKey.set(this.#buildKey(storeCountry), currency);
  }

  #buildKey({ countryCode, storeId }: StoreCountry): string {
    return `${storeId}/${countryCode}`;
  }
}
