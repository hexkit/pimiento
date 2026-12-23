'use client';

import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { createFulfillmentSet } from '../actions/createFulfillmentSet.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_FULFILLMENT_SET_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';
import { type FulfillmentSetCreationState } from '../models/FulfillmentSetCreationState.ts';

interface FulfillmentSetCreationFormProps {
  storeId: string;
}

const INITIAL_FULFILLMENT_SET_CREATION_STATE: FulfillmentSetCreationState = {
  createdName: undefined,
  failureCode: undefined,
  name: '',
};

export function FulfillmentSetCreationForm({
  storeId,
}: FulfillmentSetCreationFormProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    createFulfillmentSet,
    INITIAL_FULFILLMENT_SET_CREATION_STATE,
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
        hint="1 to 128 characters, such as Home delivery or Store pickup."
        label="Fulfillment set name"
        maxLength={MAXIMUM_FULFILLMENT_SET_NAME_LENGTH}
        name="name"
        type="text"
      />
      <SubmitButton isPending={isPending} pendingLabel="Creating…">
        Create fulfillment set
      </SubmitButton>
    </form>
  );
}
