'use client';

import { type TaxZone } from '@pimiento/backend-http';

import { createTax } from '../actions/createTax.ts';
import { taxScopeChoices } from '../data/taxScopeChoices.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';
import { TaxForm } from './TaxForm.tsx';
import { TaxSettingsFields } from './TaxSettingsFields.tsx';

interface TaxCreationFormProps {
  storeId: string;
  taxZones: readonly TaxZone[];
}

export function TaxCreationForm({
  storeId,
  taxZones,
}: TaxCreationFormProps): React.JSX.Element {
  return (
    <TaxForm
      action={createTax}
      hiddenFields={{ storeId }}
      invalidRequestMessage="Use a name of 1 to 128 characters."
      isCreation
      renderFields={(): React.JSX.Element => (
        <>
          <TaxSettingsFields taxZones={taxZones} />
          <ExplainedSelectField
            choices={taxScopeChoices}
            defaultValue="line"
            label="What is it calculated for? This cannot change later."
            name="scope"
          />
        </>
      )}
      submitLabel="Create tax"
    />
  );
}
