import {
  type TaxRequirementStepCreation,
  type TaxRequirementUpdate,
} from '@pimiento/backend-http';

import { readTaxListItems } from './readTaxListItems.ts';
import { readTaxName } from './readTaxName.ts';
import { readTaxRequirementStep } from './readTaxRequirementStep.ts';

export function readTaxRequirementUpdate(
  formData: FormData,
): (TaxRequirementUpdate & { name: string }) | undefined {
  const steps: TaxRequirementStepCreation[] | undefined = readTaxListItems(
    formData,
    'steps',
    readTaxRequirementStep,
  );

  return steps === undefined
    ? undefined
    : { name: readTaxName(formData), steps };
}
