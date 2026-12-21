'use client';

import { buildButtonClassName } from '../../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../../common/components/Alert.tsx';

interface AdminErrorProps {
  reset: () => void;
}

export default function AdminError({
  reset,
}: AdminErrorProps): React.JSX.Element {
  return (
    <div className="mx-auto max-w-xl space-y-6 px-6 py-20">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        We cannot open the store administration right now
      </h1>
      <Alert tone="error">
        <p>
          Something on our side is not answering. Please try again in a moment.
        </p>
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
