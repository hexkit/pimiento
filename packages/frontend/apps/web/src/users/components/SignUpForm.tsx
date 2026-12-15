'use client';

import { type PasswordCredentials, type User } from '@pimiento/backend-http';
import { MailCheck } from 'lucide-react';
import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { signUpWithPassword } from '../api/userSelfServiceApi.ts';
import { describeUserFormFailure } from '../calculations/describeUserFormFailure.ts';
import { isPasswordConfirmed } from '../calculations/isPasswordConfirmed.ts';
import { readPasswordCredentials } from '../calculations/readPasswordCredentials.ts';
import { type SignUpState } from '../models/SignUpState.ts';
import { PasswordFields } from './PasswordFields.tsx';
import { VerificationEmailRequest } from './VerificationEmailRequest.tsx';

interface SignUpFormProps {
  httpApiUrl: string;
}

const INITIAL_SIGN_UP_STATE: SignUpState = {
  email: '',
  failureCode: undefined,
  isSignedUp: false,
};

export function SignUpForm({ httpApiUrl }: SignUpFormProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    async (
      _previousState: SignUpState,
      formData: FormData,
    ): Promise<SignUpState> => {
      const credentials: PasswordCredentials =
        readPasswordCredentials(formData);

      if (!isPasswordConfirmed(formData)) {
        return {
          email: credentials.email,
          failureCode: 'password-mismatch',
          isSignedUp: false,
        };
      }

      const result: HttpApiResult<User> = await signUpWithPassword(
        httpApiUrl,
        credentials,
      );

      return result.isSuccess
        ? {
            email: result.value.email,
            failureCode: undefined,
            isSignedUp: true,
          }
        : {
            email: credentials.email,
            failureCode: result.code,
            isSignedUp: false,
          };
    },
    INITIAL_SIGN_UP_STATE,
  );

  if (state.isSignedUp) {
    return (
      <div className="space-y-5">
        <div className="flex gap-4 rounded-2xl bg-lime-50 p-5 text-lime-950 ring-1 ring-lime-200">
          <MailCheck aria-hidden className="size-6 shrink-0 text-lime-700" />
          <div className="space-y-1" role="status">
            <p className="font-semibold">Check your inbox</p>
            <p className="text-sm">
              We sent a confirmation link to <strong>{state.email}</strong>.
              Open it to activate your account, then sign in.
            </p>
          </div>
        </div>
        <p className="text-sm text-stone-600">Did not get the email?</p>
        <VerificationEmailRequest email={state.email} httpApiUrl={httpApiUrl} />
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-5">
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeUserFormFailure(state.failureCode)}</p>
        </Alert>
      )}
      <TextField
        autoComplete="email"
        defaultValue={state.email}
        label="Email"
        name="email"
        type="email"
      />
      <PasswordFields label="Password" />
      <SubmitButton isPending={isPending} pendingLabel="Creating your account…">
        Create account
      </SubmitButton>
    </form>
  );
}
