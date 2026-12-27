import {
  type TaxCalculation,
  TaxLineType,
  type TaxedLine,
  type TaxedLineSubject,
} from '@pimiento/backend-tax-application';
import {
  type CalculateTaxesResponse,
  type TaxedLine as TaxedLineMessage,
} from '@pimiento/backend-tax-grpc';

import { buildTaxRequirementMessage } from '../../../../taxRequirements/adapter/grpc/calculations/buildTaxRequirementMessage.js';
import { buildMissingTaxInputMessage } from './buildMissingTaxInputMessage.js';
import { buildTaxOptionMessage } from './buildTaxOptionMessage.js';
import { buildTaxTotalsMessage } from './buildTaxTotalsMessage.js';

function buildSubjectValue(
  subject: TaxedLineSubject,
): NonNullable<TaxedLineMessage['subject']> {
  switch (subject.type) {
    case TaxLineType.item:
      return { $case: 'itemId', itemId: subject.id };
    case TaxLineType.orderFee:
      return { $case: 'orderFeeTaxId', orderFeeTaxId: subject.id };
    case TaxLineType.shippingCharge:
      return { $case: 'shippingChargeId', shippingChargeId: subject.id };
  }
}

export function buildCalculateTaxesResponse(
  calculation: TaxCalculation,
): CalculateTaxesResponse {
  return {
    lines: calculation.lines.map((line: TaxedLine): TaxedLineMessage => ({
      missingInputs: line.missingInputs.map(buildMissingTaxInputMessage),
      options: line.options.map(buildTaxOptionMessage),
      subject: buildSubjectValue(line.subject),
    })),
    taxRequirements: calculation.taxRequirements.map(
      buildTaxRequirementMessage,
    ),
    totals:
      calculation.totals === null
        ? undefined
        : buildTaxTotalsMessage(calculation.totals),
  };
}
