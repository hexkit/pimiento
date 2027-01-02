import { type CartMoney } from '@pimiento/backend-http';

import { formatMoney } from '../../prices/calculations/formatMoney.ts';

interface AmountRowProps {
  /** `null` while it is unknown, and then nothing is shown. */
  amount: CartMoney | null;
  isStrong?: boolean;
  isSubtracted?: boolean;
  label: string;
}

/** A row of a description list. */
export function AmountRow({
  amount,
  isStrong = false,
  isSubtracted = false,
  label,
}: AmountRowProps): React.JSX.Element | null {
  return amount === null ? null : (
    <div
      className={`flex justify-between gap-4 ${isStrong ? 'text-lg font-bold' : 'text-sm'}`}
    >
      <dt className="min-w-0 wrap-anywhere">{label}</dt>{' '}
      <dd>{`${isSubtracted ? '−' : ''}${formatMoney(amount)}`}</dd>
    </div>
  );
}
