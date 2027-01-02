export interface PriceRegion {
  createdAt: Date;
  currencyCode: string;
  id: string;
  name: string;
  /** Of product variants and of shipping options. */
  pricesIncludeTax: boolean;
  storeId: string;
  updatedAt: Date;
}
