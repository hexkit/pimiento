import { type Tax } from '../../../taxes/domain/models/Tax.js';
import { TaxEffect } from '../../../taxes/domain/models/TaxEffect.js';
import { type TaxLine } from '../models/TaxLine.js';

export function isTaxIncluded(
  tax: Tax,
  line: Pick<TaxLine, 'amountIncludesTax'>,
): boolean {
  return (
    line.amountIncludesTax &&
    tax.effect === TaxEffect.charge &&
    !tax.isNeverIncluded
  );
}
