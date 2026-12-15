'use client';

import { useActionState } from 'react';

import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { requestPasswordReset } from '../api/userSelfServiceApi.ts';
import { describeUserFormFailure } from '../calculations/describeUserFormFailure.ts';
import { readFormText } from '../calculations/readFormText.ts';
import { type EmailRequestState } from '../models/EmailRequestState.ts';

interface PasswordResetRequestProps {
  email?: string;
  httpApiUrl: string;
}

export function PasswordResetRequest({
  email,
  httpApiUrl,
}: PasswordResetRequestProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    async (
      _previousState: EmailRequestState,
      formData: FormData,
    ): Promise<EmailRequestState> => {
      const requestedEmail: string = email ?? readFormText(formData, 'email');
      const result: HttpApiResult<undefined> = await requestPasswordReset(
        httpApiUrl,
        { email: requestedEmail },
      );

      return result.isSuccess
        ? { email: requestedEmail, failureCode: undefined, isSent: true }
        : { email: requestedEmail, failureCode: result.code, isSent: false };
    },
    { email: email ?? '', failureCode: undefined, isSent: false },
  );

  if (state.isSent) {
    return (
      <Alert tone="success">
        {email === undefined ? (
          <p>
            If an account uses <strong>{state.email}</strong>, a password reset
            link is on its way. It works for 1 hour.
          </p>
        ) : (
          <p>
            We sent a password reset link to <strong>{state.email}</strong>. It
            works for 1 hour.
          </p>
        )}
      </Alert>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeUserFormFailure(state.failureCode)}</p>
        </Alert>
      )}
      {email === undefined ? (
        <TextField
          autoComplete="email"
          defaultValue={state.email}
          label="Email"
          name="email"
          type="email"
        />
      ) : null}
      <SubmitButton
        isPending={isPending}
        pendingLabel="Sending…"
        variant={email === undefined ? 'primary' : 'secondary'}
      >
        Email me a reset link
      </SubmitButton>
    </form>
  );
}
