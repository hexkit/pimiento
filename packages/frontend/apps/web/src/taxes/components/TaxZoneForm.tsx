'use client';

import { type TaxZone } from '@pimiento/backend-http';

import { createTaxZone } from '../actions/createTaxZone.ts';
import { updateTaxZone } from '../actions/updateTaxZone.ts';
import { TaxForm } from './TaxForm.tsx';
import { TaxNameField } from './TaxNameField.tsx';
import { TaxZoneAreasField } from './TaxZoneAreasField.tsx';

interface TaxZoneFormProps {
  storeId: string;
  taxZone?: TaxZone;
}

export function TaxZoneForm({
  storeId,
  taxZone,
}: TaxZoneFormProps): React.JSX.Element {
  const isCreation: boolean = taxZone === undefined;

  return (
    <TaxForm
      action={isCreation ? createTaxZone : updateTaxZone}
      hiddenFields={{
        storeId,
        ...(taxZone === undefined ? {} : { id: taxZone.id }),
      }}
      invalidRequestMessage="At least one area must be included. Check too that the two ends of a range of postal codes have the same length and are in order."
      isCreation={isCreation}
      renderFields={(): React.JSX.Element => (
        <>
          <TaxNameField
            defaultValue={taxZone?.name ?? ''}
            hint="1 to 128 characters, such as Spain without the Canary Islands."
            label="Tax zone name"
          />
          <TaxZoneAreasField areas={taxZone?.areas ?? []} />
        </>
      )}
      submitLabel={isCreation ? 'Create tax zone' : 'Save tax zone'}
    />
  );
}
