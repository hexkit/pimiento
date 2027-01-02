/** An exact number: value / 10^decimals. */
export interface Decimal {
  readonly decimals: number;
  readonly value: bigint;
}
