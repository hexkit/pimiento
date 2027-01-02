import {
  type CalculateTaxesResponse,
  type MissingTaxInput,
  type TaxedLine,
  TaxPlace,
} from '@pimiento/backend-tax-grpc';

import { type TaxCalculation } from '../../../domain/models/TaxCalculation.js';
import { TaxCalculationType } from '../../../domain/models/TaxCalculationType.js';
import { buildTaxLines } from './buildTaxLines.js';
import { requireAnswered } from './requireAnswered.js';

/** The user writes the shipping address and the billing address. */
const USER_PLACES: readonly TaxPlace[] = [
  TaxPlace.TAX_PLACE_BUYER,
  TaxPlace.TAX_PLACE_DESTINATION,
];

function isUserAddressField({ input }: MissingTaxInput): boolean {
  return (
    input?.$case === 'addressField' &&
    USER_PLACES.includes(input.addressField.place)
  );
}

function lacksOnlyUserAddressFields({
  missingInputs,
  options,
}: TaxedLine): boolean {
  return missingInputs.length === 0
    ? options.length === 1
    : missingInputs.every(isUserAddressField);
}

export function buildTaxCalculation({
  lines,
  totals,
}: CalculateTaxesResponse): TaxCalculation {
  if (totals === undefined) {
    return {
      type: lines.every(lacksOnlyUserAddressFields)
        ? TaxCalculationType.addressIncomplete
        : TaxCalculationType.unknown,
    };
  }

  const { decimals, value } = requireAnswered(
    totals.payableAmount,
    'a payable amount',
  );

  return {
    taxLines: buildTaxLines(lines),
    total: { decimals, value },
    type: TaxCalculationType.calculated,
  };
}
