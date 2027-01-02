import { type CartShippingMethod } from '@pimiento/backend-http';

import { formatMoney } from '../../prices/calculations/formatMoney.ts';

interface ShippingMethodListProps {
  shippingMethods: readonly CartShippingMethod[];
}

export function ShippingMethodList({
  shippingMethods,
}: ShippingMethodListProps): React.JSX.Element {
  return (
    <ul className="space-y-1 text-sm text-stone-700">
      {shippingMethods.map(
        ({ amount, id, name }: CartShippingMethod): React.JSX.Element => (
          <li className="flex justify-between gap-4" key={id}>
            <span className="min-w-0 wrap-anywhere">{name}</span>{' '}
            {amount === null ? null : <span>{formatMoney(amount)}</span>}
          </li>
        ),
      )}
    </ul>
  );
}
