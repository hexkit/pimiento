import { type TaxCreation, type TaxScope } from '@pimiento/backend-http';

import { taxScopeChoices } from '../data/taxScopeChoices.ts';
import { type TaxSettings } from '../models/TaxSettings.ts';
import { readTaxChoice } from './readTaxChoice.ts';
import { readTaxSettings } from './readTaxSettings.ts';

export function readTaxCreation(formData: FormData): TaxCreation | undefined {
  const scope: TaxScope | undefined = readTaxChoice(
    formData,
    'scope',
    taxScopeChoices,
  );
  const settings: TaxSettings | undefined = readTaxSettings(formData);

  return scope === undefined || settings === undefined
    ? undefined
    : { ...settings, scope };
}
