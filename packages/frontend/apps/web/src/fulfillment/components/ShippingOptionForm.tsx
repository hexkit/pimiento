'use client';

import {
  type Currency,
  type ShippingOption,
  type ShippingProfile,
} from '@pimiento/backend-http';
import { useActionState } from 'react';

import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { PriceFields } from '../../prices/components/PriceFields.tsx';
import { createShippingOption } from '../actions/createShippingOption.ts';
import { updateShippingOption } from '../actions/updateShippingOption.ts';
import { describeServiceZoneChoice } from '../calculations/describeServiceZoneChoice.ts';
import { describeShippingOptionFormFailure } from '../calculations/describeShippingOptionFormFailure.ts';
import { initialShippingOptionFormState } from '../data/initialShippingOptionFormState.ts';
import { MAXIMUM_SHIPPING_OPTION_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';
import { type ServiceZoneChoice } from '../models/ServiceZoneChoice.ts';

interface ShippingOptionFormProps {
  currencies: readonly Currency[];
  serviceZoneChoices: readonly ServiceZoneChoice[];
  shippingOption?: ShippingOption;
  shippingProfile: ShippingProfile;
}

export function ShippingOptionForm({
  currencies,
  serviceZoneChoices,
  shippingOption,
  shippingProfile,
}: ShippingOptionFormProps): React.JSX.Element {
  const [state, submit, isPending] = useActionState(
    shippingOption === undefined ? createShippingOption : updateShippingOption,
    initialShippingOptionFormState,
  );

  return (
    <ActionForm onAction={submit}>
      <input name="storeId" type="hidden" value={shippingProfile.storeId} />
      <input
        name="shippingProfileId"
        type="hidden"
        value={shippingProfile.id}
      />
      {shippingOption === undefined ? null : (
        <input
          name="shippingOptionId"
          type="hidden"
          value={shippingOption.id}
        />
      )}
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeShippingOptionFormFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.savedName === undefined ? null : (
        <Alert tone="success">
          <p>
            {shippingOption === undefined ? 'Created' : 'Saved'} “
            {state.savedName}”.
          </p>
        </Alert>
      )}
      <div className="space-y-4" key={state.savedCount}>
        <TextField
          autoComplete="off"
          defaultValue={shippingOption?.name ?? ''}
          hint="1 to 128 characters, such as Express."
          label="Shipping option name"
          maxLength={MAXIMUM_SHIPPING_OPTION_NAME_LENGTH}
          name="name"
          type="text"
        />
        <SelectField
          choices={serviceZoneChoices.map(
            (serviceZoneChoice: ServiceZoneChoice): SelectChoice => ({
              label: describeServiceZoneChoice(serviceZoneChoice),
              value: serviceZoneChoice.id,
            }),
          )}
          {...(shippingOption === undefined
            ? {}
            : { defaultValue: shippingOption.serviceZoneId })}
          hint="Where this option delivers."
          label="Service zone"
          name="serviceZoneId"
        />
        {currencies.length === 0 ? null : (
          <PriceFields
            currencies={currencies}
            isPriceRequired
            prices={shippingOption?.priceSet.prices ?? []}
          />
        )}
      </div>
      <SubmitButton
        isPending={isPending}
        pendingLabel={shippingOption === undefined ? 'Creating…' : 'Saving…'}
      >
        {shippingOption === undefined
          ? 'Create shipping option'
          : 'Save shipping option'}
      </SubmitButton>
    </ActionForm>
  );
}
