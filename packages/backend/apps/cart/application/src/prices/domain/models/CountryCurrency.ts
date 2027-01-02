import { type Currency } from './Currency.js';

/** The currency a store has in a country, and how it writes its prices there. */
export interface CountryCurrency extends Currency {
  readonly pricesIncludeTax: boolean;
}
