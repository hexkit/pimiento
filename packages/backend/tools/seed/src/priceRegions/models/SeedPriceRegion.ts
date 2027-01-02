import { type SeedCurrencyCode } from '../../currencies/models/SeedCurrencyCode.js';

export interface SeedPriceRegion {
  countryCodes: readonly string[];
  currencyCode: SeedCurrencyCode;
  name: string;
  pricesIncludeTax: boolean;
}
