import {
  type AppliedTax,
  type TaxedLine,
  type TaxOption,
  type UntaxedTreatment as UntaxedTreatmentMessage,
} from '@pimiento/backend-tax-grpc';

import { type Decimal } from '../../../domain/models/Decimal.js';
import { type TaxLine } from '../../../domain/models/TaxLine.js';
import { type UntaxedTreatment } from '../../../domain/models/UntaxedTreatment.js';
import { TAX_EFFECT_BY_MESSAGE } from '../data/taxEffectByMessage.js';
import { UNTAXED_CATEGORY_BY_MESSAGE } from '../data/untaxedCategoryByMessage.js';
import { requireAnswered } from './requireAnswered.js';

function buildDecimal({ decimals, value }: Decimal): Decimal {
  return { decimals, value };
}

function buildUntaxedTreatment(
  untaxed: UntaxedTreatmentMessage,
): UntaxedTreatment {
  return {
    category: requireAnswered(
      UNTAXED_CATEGORY_BY_MESSAGE.get(untaxed.category),
      'a known untaxed category',
    ),
    reason: untaxed.reason ?? null,
    reasonCode: untaxed.reasonCode ?? null,
  };
}

function buildTaxLine(
  subject: TaxedLine['subject'],
  appliedTax: AppliedTax,
): TaxLine {
  return {
    amount: buildDecimal(requireAnswered(appliedTax.amount, 'a tax amount')),
    effect: requireAnswered(
      TAX_EFFECT_BY_MESSAGE.get(appliedTax.effect),
      'a known tax effect',
    ),
    isIncluded: appliedTax.included,
    itemId: subject?.$case === 'itemId' ? subject.itemId : null,
    name: appliedTax.taxName,
    rate:
      appliedTax.treatment?.$case === 'rate'
        ? buildDecimal(appliedTax.treatment.rate)
        : null,
    shippingMethodId:
      subject?.$case === 'shippingChargeId' ? subject.shippingChargeId : null,
    taxableAmount: buildDecimal(
      requireAnswered(appliedTax.taxableAmount, 'a taxable amount'),
    ),
    taxId: appliedTax.taxId,
    taxRuleId: appliedTax.taxRuleId,
    untaxed:
      appliedTax.treatment?.$case === 'untaxed'
        ? buildUntaxedTreatment(appliedTax.treatment.untaxed)
        : null,
  };
}

/** Of lines that have one option each. */
export function buildTaxLines(taxedLines: readonly TaxedLine[]): TaxLine[] {
  return taxedLines.flatMap(({ options, subject }: TaxedLine): TaxLine[] =>
    options.flatMap(({ taxes }: TaxOption): TaxLine[] =>
      taxes.map((appliedTax: AppliedTax): TaxLine =>
        buildTaxLine(subject, appliedTax),
      ),
    ),
  );
}
