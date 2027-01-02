import { type Decimal } from '../../../taxes/domain/models/Decimal.js';
import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { type TaxLine } from '../../../taxes/domain/models/TaxLine.js';

function serializeRate(rate: Decimal | null): string | null {
  return rate === null
    ? null
    : `${String(rate.value)}e-${String(rate.decimals)}`;
}

function buildKey({
  effect,
  isIncluded,
  name,
  rate,
  taxId,
  untaxed,
}: TaxLine): string {
  return JSON.stringify([
    name,
    taxId,
    effect,
    isIncluded,
    serializeRate(rate),
    untaxed?.category,
    untaxed?.reasonCode,
    untaxed?.reason,
  ]);
}

function addDecimals(first: Decimal, second: Decimal): Decimal {
  return { decimals: first.decimals, value: first.value + second.value };
}

function addTaxLine(tax: Tax, { amount, taxableAmount }: TaxLine): Tax {
  return {
    ...tax,
    amount: addDecimals(tax.amount, amount),
    taxableAmount: addDecimals(tax.taxableAmount, taxableAmount),
  };
}

function buildTax(taxLine: TaxLine): Tax {
  return {
    amount: taxLine.amount,
    effect: taxLine.effect,
    isIncluded: taxLine.isIncluded,
    name: taxLine.name,
    rate: taxLine.rate,
    taxableAmount: taxLine.taxableAmount,
    taxId: taxLine.taxId,
    untaxed: taxLine.untaxed,
  };
}

/**
 * One tax for each rate or untaxed treatment, and for whether the prices
 * contain it. The order does not depend on the one of the lines, so a completed
 * cart answers what the user saw.
 */
export function sumTaxLines(taxLines: readonly TaxLine[]): Tax[] {
  const taxByKey: Map<string, Tax> = new Map<string, Tax>();

  for (const taxLine of taxLines) {
    const key: string = buildKey(taxLine);
    const tax: Tax | undefined = taxByKey.get(key);

    taxByKey.set(
      key,
      tax === undefined ? buildTax(taxLine) : addTaxLine(tax, taxLine),
    );
  }

  return [...taxByKey]
    .sort(([first]: [string, Tax], [second]: [string, Tax]): number =>
      first < second ? -1 : 1,
    )
    .map(([, tax]: [string, Tax]): Tax => tax);
}
