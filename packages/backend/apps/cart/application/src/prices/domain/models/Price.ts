export interface Price {
  readonly currencyCode: string;
  readonly decimals: number;
  readonly priceSetId: string;
  readonly value: bigint;
}
