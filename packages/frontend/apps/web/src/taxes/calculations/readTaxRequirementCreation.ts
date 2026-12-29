import {
  type TaxRequirementCreation,
  type TaxRequirementScope,
} from '@pimiento/backend-http';

import { taxRequirementScopeChoices } from '../data/taxRequirementScopeChoices.ts';
import { readTaxChoice } from './readTaxChoice.ts';
import { readTaxRequirementUpdate } from './readTaxRequirementUpdate.ts';

export function readTaxRequirementCreation(
  formData: FormData,
): TaxRequirementCreation | undefined {
  const scope: TaxRequirementScope | undefined = readTaxChoice(
    formData,
    'scope',
    taxRequirementScopeChoices,
  );
  const fields: ReturnType<typeof readTaxRequirementUpdate> =
    readTaxRequirementUpdate(formData);

  return scope === undefined || fields === undefined
    ? undefined
    : { ...fields, scope };
}
