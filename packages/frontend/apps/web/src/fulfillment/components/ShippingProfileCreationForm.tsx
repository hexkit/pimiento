'use client';

import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { createShippingProfile } from '../actions/createShippingProfile.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_SHIPPING_PROFILE_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';
import { type ShippingProfileCreationState } from '../models/ShippingProfileCreationState.ts';

interface ShippingProfileCreationFormProps {
  storeId: string;
}

const INITIAL_SHIPPING_PROFILE_CREATION_STATE: ShippingProfileCreationState = {
  createdName: undefined,
  failureCode: undefined,
  name: '',
};

export function ShippingProfileCreationForm({
  storeId,
}: ShippingProfileCreationFormProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    createShippingProfile,
    INITIAL_SHIPPING_PROFILE_CREATION_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input name="storeId" type="hidden" value={storeId} />
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeFulfillmentAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.createdName === undefined ? null : (
        <Alert tone="success">
          <p>Created “{state.createdName}”.</p>
        </Alert>
      )}
      <TextField
        autoComplete="off"
        defaultValue={state.name}
        hint="1 to 128 characters, such as Standard or Fragile."
        label="Shipping profile name"
        maxLength={MAXIMUM_SHIPPING_PROFILE_NAME_LENGTH}
        name="name"
        type="text"
      />
      <SubmitButton isPending={isPending} pendingLabel="Creating…">
        Create shipping profile
      </SubmitButton>
    </form>
  );
}
