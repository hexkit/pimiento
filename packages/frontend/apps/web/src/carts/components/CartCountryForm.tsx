'use client';

import { type StoreCountry } from '@pimiento/backend-http';
import { useActionState } from 'react';

import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { CheckboxField } from '../../common/components/CheckboxField.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { buildCountryChoices } from '../../countries/calculations/buildCountryChoices.ts';
import { changeCartCountry } from '../actions/changeCartCountry.ts';
import { describeCartChangeFailure } from '../calculations/describeCartChangeFailure.ts';

interface CartCountryFormProps {
  cartId: string;
  countries: readonly StoreCountry[];
  hasShippingAddress: boolean;
}

export function CartCountryForm({
  cartId,
  countries,
  hasShippingAddress,
}: CartCountryFormProps): React.JSX.Element {
  const [{ failureCode }, submit, isPending] = useActionState(
    changeCartCountry,
    { failureCode: undefined },
  );

  return (
    <ActionForm onAction={submit}>
      <input name="cartId" type="hidden" value={cartId} />
      <input
        name="hasShippingAddress"
        type="hidden"
        value={String(hasShippingAddress)}
      />
      <SelectField
        choices={[
          { label: 'Choose a country', value: '' },
          ...buildCountryChoices(countries),
        ]}
        hint="Prices can change with the country."
        label="New country"
        name="countryCode"
      />
      {hasShippingAddress ? (
        <CheckboxField
          isCheckedByDefault={false}
          label="Remove the shipping address of this cart, because it is in the old country"
          name="isAddressRemovalConfirmed"
        />
      ) : null}
      {failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeCartChangeFailure(failureCode)}</p>
        </Alert>
      )}
      <SubmitButton
        isPending={isPending}
        pendingLabel="Changing…"
        variant="secondary"
      >
        Change the country
      </SubmitButton>
    </ActionForm>
  );
}
