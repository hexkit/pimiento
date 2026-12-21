'use client';

import { Trash2 } from 'lucide-react';
import { useActionState, useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { deleteStore } from '../actions/deleteStore.ts';
import { describeStoreAdministrationFailure } from '../calculations/describeStoreAdministrationFailure.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';

interface StoreDeletionFormProps {
  storeId: string;
  storeName: string;
}

const INITIAL_STORE_DELETION_STATE: StoreChangeState = {
  failureCode: undefined,
};

export function StoreDeletionForm({
  storeId,
  storeName,
}: StoreDeletionFormProps): React.JSX.Element {
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [state, formAction, isPending] = useActionState(
    deleteStore,
    INITIAL_STORE_DELETION_STATE,
  );

  if (!isConfirming) {
    return (
      <button
        className={buildButtonClassName('secondary')}
        onClick={() => {
          setIsConfirming(true);
        }}
        type="button"
      >
        <Trash2 aria-hidden className="size-4" />
        Delete store
      </button>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input name="storeId" type="hidden" value={storeId} />
      <Alert tone="error">
        <p>
          Delete “{storeName}” and remove all its managers? This cannot be
          undone.
        </p>
      </Alert>
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeStoreAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
      <div className="flex flex-wrap gap-3">
        <button
          className={buildButtonClassName('primary')}
          disabled={isPending}
          type="submit"
        >
          <Trash2 aria-hidden className="size-4" />
          {isPending ? 'Deleting…' : 'Yes, delete it'}
        </button>
        <button
          className={buildButtonClassName('secondary')}
          disabled={isPending}
          onClick={() => {
            setIsConfirming(false);
          }}
          type="button"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
