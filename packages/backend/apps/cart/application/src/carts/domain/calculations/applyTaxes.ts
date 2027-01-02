import { type Tax } from '../../../taxes/domain/models/Tax.js';
import {
  type CompleteTaxCalculation,
  type TaxCalculation,
} from '../../../taxes/domain/models/TaxCalculation.js';
import { TaxCalculationType } from '../../../taxes/domain/models/TaxCalculationType.js';
import { CartIssue } from '../models/CartIssue.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { isTooLargeAmount } from './isTooLargeAmount.js';
import { sumTaxLines } from './sumTaxLines.js';

function addIssue(cart: ResolvedCart, issue: CartIssue): ResolvedCart {
  return { ...cart, issues: [...cart.issues, issue] };
}

/** Gives its taxes and its total to a cart without issues, or an issue. */
export function applyTaxes(
  cart: ResolvedCart,
  calculation: TaxCalculation,
  taxedOn: string,
): ResolvedCart {
  switch (calculation.type) {
    case TaxCalculationType.addressIncomplete:
      return addIssue(cart, CartIssue.addressIncomplete);
    case TaxCalculationType.unknown:
      return addIssue(cart, CartIssue.taxesUnknown);
    case TaxCalculationType.calculated: {
      const { taxLines, total }: CompleteTaxCalculation = calculation;
      const taxes: Tax[] = sumTaxLines(taxLines);
      const hasTooLargeAmount: boolean = [
        total,
        ...taxes.flatMap(({ amount, taxableAmount }: Tax): MoneyAmount[] => [
          amount,
          taxableAmount,
        ]),
      ].some(isTooLargeAmount);

      return hasTooLargeAmount
        ? addIssue(cart, CartIssue.amountTooLarge)
        : { ...cart, taxedOn, taxes, taxLines, total };
    }
  }
}
