'use client';

import { useActionState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { describeStoreAdministrationFailure } from '../calculations/describeStoreAdministrationFailure.ts';
import { type StoreChangeState } from '../models/StoreChangeState.ts';

interface StoreChangeButtonProps {
  accessibleLabel: string;
  action: (
    previousState: StoreChangeState,
    formData: FormData,
  ) => Promise<StoreChangeState>;
  label: string;
  pendingLabel: string;
  storeId: string;
  userId: string;
}

const INITIAL_STORE_CHANGE_STATE: StoreChangeState = {
  failureCode: undefined,
};

export function StoreChangeButton({
  accessibleLabel,
  action,
  label,
  pendingLabel,
  storeId,
  userId,
}: StoreChangeButtonProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_STORE_CHANGE_STATE,
  );

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <input name="storeId" type="hidden" value={storeId} />
      <input name="userId" type="hidden" value={userId} />
      <button
        aria-label={accessibleLabel}
        className={buildButtonClassName('secondary')}
        disabled={isPending}
        type="submit"
      >
        {isPending ? pendingLabel : label}
      </button>
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeStoreAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
    </form>
  );
}
