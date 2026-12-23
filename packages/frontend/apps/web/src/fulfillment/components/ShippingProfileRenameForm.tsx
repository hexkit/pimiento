'use client';

import { type ShippingProfile } from '@pimiento/backend-http';
import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { renameShippingProfile } from '../actions/renameShippingProfile.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_SHIPPING_PROFILE_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';

interface ShippingProfileRenameFormProps {
  shippingProfile: ShippingProfile;
}

export function ShippingProfileRenameForm({
  shippingProfile,
}: ShippingProfileRenameFormProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(renameShippingProfile, {
    failureCode: undefined,
    name: shippingProfile.name,
    renamedName: undefined,
  });

  return (
    <form action={formAction} className="space-y-4">
      <input name="storeId" type="hidden" value={shippingProfile.storeId} />
      <input
        name="shippingProfileId"
        type="hidden"
        value={shippingProfile.id}
      />
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeFulfillmentAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.renamedName === undefined ? null : (
        <Alert tone="success">
          <p>Renamed to “{state.renamedName}”.</p>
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
      <SubmitButton isPending={isPending} pendingLabel="Renaming…">
        Rename shipping profile
      </SubmitButton>
    </form>
  );
}
