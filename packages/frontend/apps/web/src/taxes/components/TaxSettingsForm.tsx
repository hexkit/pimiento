'use client';

import { type Tax, type TaxZone } from '@pimiento/backend-http';

import { updateTaxSettings } from '../actions/updateTaxSettings.ts';
import { findChoiceLabel } from '../calculations/findChoiceLabel.ts';
import { taxScopeChoices } from '../data/taxScopeChoices.ts';
import { TaxForm } from './TaxForm.tsx';
import { TaxScopeText } from './TaxScopeText.tsx';
import { TaxSettingsFields } from './TaxSettingsFields.tsx';

interface TaxSettingsFormProps {
  tax: Tax;
  taxZones: readonly TaxZone[];
}

export function TaxSettingsForm({
  tax,
  taxZones,
}: TaxSettingsFormProps): React.JSX.Element {
  return (
    <TaxForm
      action={updateTaxSettings}
      hiddenFields={{ id: tax.id, storeId: tax.storeId }}
      invalidRequestMessage="Use a name of 1 to 128 characters."
      isCreation={false}
      renderFields={(): React.JSX.Element => (
        <>
          <TaxSettingsFields tax={tax} taxZones={taxZones} />
          <TaxScopeText
            label="What is it calculated for?"
            scopeLabel={findChoiceLabel(taxScopeChoices, tax.scope)}
          />
        </>
      )}
      submitLabel="Save settings"
    />
  );
}
