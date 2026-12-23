export interface Price {
  createdAt: Date;
  currencyCode: string;
  decimals: number;
  id: string;
  priceSetId: string;
  updatedAt: Date;
  value: bigint;
}
