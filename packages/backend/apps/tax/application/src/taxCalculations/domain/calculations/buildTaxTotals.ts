import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { type AppliedTax } from '../models/AppliedTax.js';
import { type TaxOption } from '../models/TaxOption.js';
import { type TaxSubtotal } from '../models/TaxSubtotal.js';
import { type TaxTotals } from '../models/TaxTotals.js';
import { groupBy } from './groupBy.js';
import { serializeValue } from './serializeValue.js';
import { subtractDecimals } from './subtractDecimals.js';
import { sumDecimals } from './sumDecimals.js';

function buildTaxSubtotal(
  tax: AppliedTax,
  taxes: readonly AppliedTax[],
  decimals: number,
): TaxSubtotal {
  return {
    amount: sumDecimals(
      taxes.map(({ amount }: AppliedTax): Decimal => amount),
      decimals,
    ),
    effect: tax.effect,
    taxableAmount: sumDecimals(
      taxes.map(({ taxableAmount }: AppliedTax): Decimal => taxableAmount),
      decimals,
    ),
    taxId: tax.taxId,
    taxName: tax.taxName,
    treatment: tax.treatment,
  };
}

/** The totals of an order whose lines have one option each. */
export function buildTaxTotals(
  options: readonly TaxOption[],
  decimals: number,
): TaxTotals {
  const grossAmount: Decimal = sumDecimals(
    options.map((option: TaxOption): Decimal => option.grossAmount),
    decimals,
  );
  const withheldAmount: Decimal = sumDecimals(
    options.map((option: TaxOption): Decimal => option.withheldAmount),
    decimals,
  );

  return {
    grossAmount,
    netAmount: sumDecimals(
      options.map((option: TaxOption): Decimal => option.netAmount),
      decimals,
    ),
    payableAmount: subtractDecimals(grossAmount, withheldAmount),
    subtotals: groupBy(
      options.flatMap(({ taxes }: TaxOption): readonly AppliedTax[] => taxes),
      ({ taxId, treatment }: AppliedTax): string =>
        serializeValue([taxId, treatment]),
    ).flatMap((taxes: AppliedTax[]): TaxSubtotal[] =>
      taxes
        .slice(0, 1)
        .map((tax: AppliedTax): TaxSubtotal =>
          buildTaxSubtotal(tax, taxes, decimals),
        ),
    ),
    withheldAmount,
  };
}
