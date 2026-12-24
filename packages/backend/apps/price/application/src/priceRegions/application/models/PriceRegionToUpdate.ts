export interface PriceRegionToUpdate {
  countryCodes: readonly string[] | undefined;
  currencyCode: string | undefined;
  id: string;
  name: string | undefined;
  storeId: string;
}
