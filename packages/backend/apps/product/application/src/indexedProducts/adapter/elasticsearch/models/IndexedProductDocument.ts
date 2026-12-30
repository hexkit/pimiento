export interface IndexedProductPriceDocument {
  amount: number;
  currencyCode: string;
  decimals: number;
  value: string;
}

export interface IndexedProductDocument {
  createdAt: string;
  description: string | null;
  handle: string;
  id: string;
  lowestPrices: IndexedProductPriceDocument[];
  storeId: string;
  subtitle: string | null;
  thumbnail: string | null;
  title: string;
  version: number;
}
