'use client';

import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { createStore } from '../actions/createStore.ts';
import { describeStoreAdministrationFailure } from '../calculations/describeStoreAdministrationFailure.ts';
import { MAXIMUM_STORE_NAME_LENGTH } from '../models/storeAdministrationLimits.ts';
import { type StoreCreationState } from '../models/StoreCreationState.ts';

const INITIAL_STORE_CREATION_STATE: StoreCreationState = {
  failureCode: undefined,
  name: '',
};

export function StoreCreationForm(): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    createStore,
    INITIAL_STORE_CREATION_STATE,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeStoreAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
      <TextField
        autoComplete="off"
        defaultValue={state.name}
        hint="1 to 128 characters. Names are case sensitive."
        label="Store name"
        maxLength={MAXIMUM_STORE_NAME_LENGTH}
        name="name"
        type="text"
      />
      <SubmitButton isPending={isPending} pendingLabel="Creating…">
        Create store
      </SubmitButton>
    </form>
  );
}
