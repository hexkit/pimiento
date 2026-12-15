'use client';

import { LogOut } from 'lucide-react';
import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { signOut } from '../actions/signOut.ts';
import { describeUserFormFailure } from '../calculations/describeUserFormFailure.ts';
import { type SignOutState } from '../models/SignOutState.ts';

const INITIAL_SIGN_OUT_STATE: SignOutState = { failureCode: undefined };

export function SignOutButton(): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    signOut,
    INITIAL_SIGN_OUT_STATE,
  );

  return (
    <form action={formAction} className="space-y-3">
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeUserFormFailure(state.failureCode)}</p>
        </Alert>
      )}
      <button
        className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-stone-700 ring-1 ring-stone-300 transition-colors hover:bg-stone-100 disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        <LogOut aria-hidden className="size-4" />
        {isPending ? 'Signing out…' : 'Sign out'}
      </button>
    </form>
  );
}
