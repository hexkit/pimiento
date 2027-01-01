const MAXIMUM_AMOUNT_DECIMALS: number = 20;

export function isValidAmountDecimals(decimals: number): boolean {
  return (
    Number.isSafeInteger(decimals) &&
    decimals >= 0 &&
    decimals <= MAXIMUM_AMOUNT_DECIMALS
  );
}
