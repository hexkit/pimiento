'use client';

import { Trash2 } from 'lucide-react';
import { useActionState, useState } from 'react';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { buildButtonClassName } from '../calculations/buildButtonClassName.ts';
import { type DeletionState } from '../models/DeletionState.ts';
import { Alert } from './Alert.tsx';

interface DeletionButtonProps {
  action: (
    previousState: DeletionState,
    formData: FormData,
  ) => Promise<DeletionState>;
  describeFailure: (code: HttpApiFailureCode) => string;
  fields: Readonly<Record<string, string>>;
  itemName: string;
  prompt: string;
}

const INITIAL_DELETION_STATE: DeletionState = {
  failureCode: undefined,
};

export function DeletionButton({
  action,
  describeFailure,
  fields,
  itemName,
  prompt,
}: DeletionButtonProps): React.JSX.Element {
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [state, formAction, isPending] = useActionState(
    action,
    INITIAL_DELETION_STATE,
  );

  if (!isConfirming) {
    return (
      <button
        aria-label={`Delete ${itemName}`}
        className={buildButtonClassName('secondary')}
        onClick={() => {
          setIsConfirming(true);
        }}
        type="button"
      >
        <Trash2 aria-hidden className="size-4" />
        Delete
      </button>
    );
  }

  return (
    <form
      action={formAction}
      className="w-full space-y-3 rounded-2xl bg-pepper-50 p-4"
    >
      {Object.entries(fields).map(
        ([name, value]: [string, string]): React.JSX.Element => (
          <input key={name} name={name} type="hidden" value={value} />
        ),
      )}
      <p className="text-sm text-pepper-900">{prompt}</p>
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeFailure(state.failureCode)}</p>
        </Alert>
      )}
      <div className="flex flex-wrap gap-2">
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
