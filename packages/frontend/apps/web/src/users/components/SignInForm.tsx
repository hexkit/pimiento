'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { returnPathParameter } from '../../sessions/data/returnPathParameter.ts';
import { signIn } from '../actions/signIn.ts';
import { describeUserFormFailure } from '../calculations/describeUserFormFailure.ts';
import { type SignInState } from '../models/SignInState.ts';
import { VerificationEmailRequest } from './VerificationEmailRequest.tsx';

interface SignInFormProps {
  httpApiUrl: string;
  returnPath?: string | undefined;
}

const INITIAL_SIGN_IN_STATE: SignInState = {
  email: '',
  failureCode: undefined,
};

export function SignInForm({
  httpApiUrl,
  returnPath,
}: SignInFormProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    signIn,
    INITIAL_SIGN_IN_STATE,
  );

  return (
    <div className="space-y-5">
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeUserFormFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.failureCode === 'email-not-verified' ? (
        <VerificationEmailRequest email={state.email} httpApiUrl={httpApiUrl} />
      ) : null}
      <form action={formAction} className="space-y-5">
        {returnPath === undefined ? null : (
          <input name={returnPathParameter} type="hidden" value={returnPath} />
        )}
        <TextField
          autoComplete="email"
          defaultValue={state.email}
          label="Email"
          name="email"
          type="email"
        />
        <TextField
          autoComplete="current-password"
          label="Password"
          name="password"
          type="password"
        />
        <div className="flex justify-end">
          <Link
            className="text-sm font-semibold text-purple-700 hover:text-purple-900"
            href="/reset-password"
          >
            Forgot your password?
          </Link>
        </div>
        <SubmitButton isPending={isPending} pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>
    </div>
  );
}
