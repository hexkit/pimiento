'use client';

import Link from 'next/link';
import { useActionState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { resetPassword } from '../api/userSelfServiceApi.ts';
import { describeUserFormFailure } from '../calculations/describeUserFormFailure.ts';
import { isPasswordConfirmed } from '../calculations/isPasswordConfirmed.ts';
import { readFormText } from '../calculations/readFormText.ts';
import { type PasswordResetState } from '../models/PasswordResetState.ts';
import { PasswordFields } from './PasswordFields.tsx';
import { PasswordResetRequest } from './PasswordResetRequest.tsx';

interface PasswordResetFormProps {
  httpApiUrl: string;
  token: string;
}

const INITIAL_PASSWORD_RESET_STATE: PasswordResetState = {
  failureCode: undefined,
  isReset: false,
};

export function PasswordResetForm({
  httpApiUrl,
  token,
}: PasswordResetFormProps): React.JSX.Element {
  const [state, formAction, isPending] = useActionState(
    async (
      _previousState: PasswordResetState,
      formData: FormData,
    ): Promise<PasswordResetState> => {
      if (!isPasswordConfirmed(formData)) {
        return { failureCode: 'password-mismatch', isReset: false };
      }

      const result: HttpApiResult<undefined> = await resetPassword(httpApiUrl, {
        password: readFormText(formData, 'password'),
        token,
      });

      return result.isSuccess
        ? { failureCode: undefined, isReset: true }
        : { failureCode: result.code, isReset: false };
    },
    INITIAL_PASSWORD_RESET_STATE,
  );

  if (state.isReset) {
    return (
      <div className="space-y-5">
        <Alert tone="success">
          <p>Your password has been updated.</p>
        </Alert>
        <Link
          className={`${buildButtonClassName('primary')} w-full`}
          href="/login"
        >
          Sign in with your new password
        </Link>
      </div>
    );
  }

  if (state.failureCode === 'invalid-password-reset-token') {
    return (
      <div className="space-y-5">
        <Alert tone="error">
          <p>{describeUserFormFailure(state.failureCode)}</p>
        </Alert>
        <PasswordResetRequest httpApiUrl={httpApiUrl} />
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
      <PasswordFields label="New password" />
      <SubmitButton isPending={isPending} pendingLabel="Saving…">
        Save new password
      </SubmitButton>
    </form>
  );
}
