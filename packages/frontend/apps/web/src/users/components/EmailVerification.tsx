'use client';

import { LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { verifyEmail } from '../api/userSelfServiceApi.ts';
import { describeUserFormFailure } from '../calculations/describeUserFormFailure.ts';
import { VerificationEmailRequest } from './VerificationEmailRequest.tsx';

interface EmailVerificationProps {
  httpApiUrl: string;
  token: string;
}

export function EmailVerification({
  httpApiUrl,
  token,
}: EmailVerificationProps): React.JSX.Element {
  const [result, setResult] = useState<HttpApiResult<undefined> | undefined>(
    undefined,
  );
  const isTokenSentRef: React.RefObject<boolean> = useRef(false);

  useEffect(() => {
    if (isTokenSentRef.current) {
      return;
    }

    isTokenSentRef.current = true;

    void verifyEmail(httpApiUrl, { token }).then(setResult);
  }, [httpApiUrl, token]);

  if (result === undefined) {
    return (
      <p className="flex items-center gap-3 text-stone-600" role="status">
        <LoaderCircle
          aria-hidden
          className="size-5 animate-spin text-purple-600"
        />
        Confirming your email…
      </p>
    );
  }

  if (result.isSuccess) {
    return (
      <div className="space-y-5">
        <Alert tone="success">
          <p>Your email is confirmed. Welcome to Pimiento!</p>
        </Alert>
        <Link
          className={`${buildButtonClassName('primary')} w-full`}
          href="/login"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <Alert tone="error">
        <p>{describeUserFormFailure(result.code)}</p>
      </Alert>
      {result.code === 'invalid-verification-token' ? (
        <VerificationEmailRequest httpApiUrl={httpApiUrl} />
      ) : null}
    </div>
  );
}
