'use client';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';

interface ShopErrorProps {
  /** Reads the page again, so it shows a change whose answer was lost. */
  retry: () => void;
}

export default function ShopError({
  retry,
}: ShopErrorProps): React.JSX.Element {
  return (
    <div className="mx-auto max-w-xl space-y-6 px-6 py-20">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        We cannot show this page right now
      </h1>
      <Alert tone="error">
        <p>
          Your connection or something on our side is not answering. A change
          you have just made may be saved, so look at it before you make it
          again.
        </p>
      </Alert>
      <button
        className={buildButtonClassName('primary')}
        onClick={() => {
          retry();
        }}
        type="button"
      >
        Try again
      </button>
    </div>
  );
}
