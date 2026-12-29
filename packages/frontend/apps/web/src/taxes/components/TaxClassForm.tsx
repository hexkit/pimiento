'use client';

import { type TaxClass } from '@pimiento/backend-http';

import { createTaxClass } from '../actions/createTaxClass.ts';
import { updateTaxClass } from '../actions/updateTaxClass.ts';
import { TaxForm } from './TaxForm.tsx';
import { TaxNameField } from './TaxNameField.tsx';

interface TaxClassFormProps {
  storeId: string;
  taxClass?: TaxClass;
}

export function TaxClassForm({
  storeId,
  taxClass,
}: TaxClassFormProps): React.JSX.Element {
  const isCreation: boolean = taxClass === undefined;

  return (
    <TaxForm
      action={isCreation ? createTaxClass : updateTaxClass}
      hiddenFields={{
        storeId,
        ...(taxClass === undefined ? {} : { taxClassId: taxClass.id }),
      }}
      invalidRequestMessage="Use a name of 1 to 128 characters."
      isCreation={isCreation}
      renderFields={(): React.JSX.Element => (
        <TaxNameField
          defaultValue={taxClass?.name ?? ''}
          hint="1 to 128 characters, such as Books. Unique in the store."
          label="Tax class name"
        />
      )}
      submitLabel={isCreation ? 'Create tax class' : 'Rename tax class'}
    />
  );
}
