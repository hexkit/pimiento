import { type Currency } from './Currency.js';
import { type StoreCountry } from './StoreCountry.js';

/** The currency that each store has for each country it serves. */
export class StoreCountryCurrencies {
  readonly #currencyByKey: Map<string, Currency> = new Map<string, Currency>();

  public find(storeCountry: StoreCountry): Currency | null {
    return this.#currencyByKey.get(this.#buildKey(storeCountry)) ?? null;
  }

  public set(storeCountry: StoreCountry, currency: Currency): void {
    this.#currencyByKey.set(this.#buildKey(storeCountry), currency);
  }

  #buildKey({ countryCode, storeId }: StoreCountry): string {
    return `${storeId}/${countryCode}`;
  }
}
