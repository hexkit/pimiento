'use client';

import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { createServiceZone } from '../actions/createServiceZone.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_SERVICE_ZONE_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';
import { type ServiceZoneCreationState } from '../models/ServiceZoneCreationState.ts';

interface ServiceZoneCreationFormProps {
  fulfillmentSetId: string;
  storeId: string;
}

const INITIAL_SERVICE_ZONE_CREATION_STATE: ServiceZoneCreationState = {
  createdName: undefined,
  failureCode: undefined,
  name: '',
};

export function ServiceZoneCreationForm({
  fulfillmentSetId,
  storeId,
}: ServiceZoneCreationFormProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    createServiceZone,
    INITIAL_SERVICE_ZONE_CREATION_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      <input name="storeId" type="hidden" value={storeId} />
      <input name="fulfillmentSetId" type="hidden" value={fulfillmentSetId} />
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeFulfillmentAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.createdName === undefined ? null : (
        <Alert tone="success">
          <p>
            Created “{state.createdName}”. Open it to add the areas it covers.
          </p>
        </Alert>
      )}
      <TextField
        autoComplete="off"
        defaultValue={state.name}
        hint="1 to 128 characters, such as Mainland Spain or Canary Islands."
        label="Service zone name"
        maxLength={MAXIMUM_SERVICE_ZONE_NAME_LENGTH}
        name="name"
        type="text"
      />
      <SubmitButton isPending={isPending} pendingLabel="Creating…">
        Create service zone
      </SubmitButton>
    </form>
  );
}
