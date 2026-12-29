import { type TaxDecimal, type TaxNumberRange } from '@pimiento/backend-http';

export function describeTaxNumberRange(
  { from, to }: TaxNumberRange,
  describeNumber: (number: TaxDecimal) => string,
): string {
  if (from === null) {
    return to === null ? 'any' : `under ${describeNumber(to)}`;
  }

  return to === null
    ? `${describeNumber(from)} or more`
    : `${describeNumber(from)} or more and under ${describeNumber(to)}`;
}
