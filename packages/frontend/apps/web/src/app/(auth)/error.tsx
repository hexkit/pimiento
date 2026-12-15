'use client';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';

interface AuthErrorProps {
  reset: () => void;
}

export default function AuthError({
  reset,
}: AuthErrorProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        Something went wrong on our side
      </h1>
      <Alert tone="error">
        <p>Your account is safe. Please try again in a moment.</p>
      </Alert>
      <button
        className={buildButtonClassName('primary')}
        onClick={() => {
          reset();
        }}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}
