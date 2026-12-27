import { type AppliedTax } from '../models/AppliedTax.js';
import { type AppliedTaxTreatment } from '../models/AppliedTaxTreatment.js';
import { AppliedTaxTreatmentType } from '../models/AppliedTaxTreatmentType.js';
import { type MissingTaxInput } from '../models/MissingTaxInput.js';
import { type TaxAssumption } from '../models/TaxAssumption.js';
import { type TaxCalculation } from '../models/TaxCalculation.js';
import { type TaxedLine } from '../models/TaxedLine.js';
import { type TaxNotice } from '../models/TaxNotice.js';
import { type TaxOption } from '../models/TaxOption.js';
import { UnknownTaxFactType } from '../models/UnknownTaxFactType.js';
import { describeDecimal } from './describeDecimal.js';

function describeAssumption(assumption: TaxAssumption): string {
  return assumption.type === UnknownTaxFactType.buyerKind
    ? assumption.buyerKind
    : `${assumption.isMet ? '' : 'not '}${assumption.taxRequirementId}${
        assumption.lineId === null ? '' : `@${assumption.lineId}`
      }`;
}

function describeTreatment(treatment: AppliedTaxTreatment): string {
  switch (treatment.type) {
    case AppliedTaxTreatmentType.fixed:
      return 'fixed';
    case AppliedTaxTreatmentType.rate:
      return describeDecimal(treatment.rate);
    case AppliedTaxTreatmentType.untaxed:
      return treatment.untaxed.reasonCode ?? treatment.untaxed.category;
  }
}

function describeOption(option: TaxOption): string {
  const assumptions: string = option.assumptions
    .map(describeAssumption)
    .join(' & ');
  const taxes: string = option.taxes
    .map(
      ({ amount, taxableAmount, taxId, treatment }: AppliedTax): string =>
        `, ${taxId} ${describeTreatment(treatment)} of ${describeDecimal(
          taxableAmount,
        )} = ${describeDecimal(amount)}`,
    )
    .join('');

  return `${assumptions === '' ? '' : `${assumptions}: `}${describeDecimal(
    option.netAmount,
  )} -> ${describeDecimal(option.grossAmount)}${taxes}${option.notices
    .map((notice: TaxNotice): string => ` (${notice})`)
    .join('')}`;
}

function describeMissingInput(input: MissingTaxInput): string {
  switch (input.type) {
    case UnknownTaxFactType.addressField:
      return `missing ${input.field} of the ${input.place}`;
    case UnknownTaxFactType.attribute:
      return `missing ${input.key} of ${input.lineId ?? 'the buyer'}`;
    case UnknownTaxFactType.buyerKind:
      return 'missing the kind of the buyer';
    case UnknownTaxFactType.requirement:
      return `missing ${input.taxRequirementId} of ${input.lineId ?? 'the order'}`;
  }
}

/** One text for each option or missing input, to read and compare. */
export function describeTaxedLines(
  calculation: TaxCalculation,
): Record<string, string[]> {
  return Object.fromEntries(
    calculation.lines.map(
      ({ missingInputs, options, subject }: TaxedLine): [string, string[]] => [
        subject.id,
        [
          ...missingInputs.map(describeMissingInput),
          ...options.map(describeOption),
        ],
      ],
    ),
  );
}
