export interface PriceRegionToCreate {
  countryCodes: readonly string[];
  currencyCode: string;
  name: string;
  /** They do when unset. */
  pricesIncludeTax: boolean | undefined;
  storeId: string;
}
