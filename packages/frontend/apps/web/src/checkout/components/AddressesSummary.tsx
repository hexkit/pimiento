import { type CartAddress } from '@pimiento/backend-http';

import { AddressText } from './AddressText.tsx';

interface AddressesSummaryProps {
  billingAddress: CartAddress | null;
  shippingAddress: CartAddress;
}

export function AddressesSummary({
  billingAddress,
  shippingAddress,
}: AddressesSummaryProps): React.JSX.Element {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">Shipping address</h3>
        <AddressText address={shippingAddress} />
      </div>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">Billing address</h3>
        {billingAddress === null ? (
          <p className="text-sm text-stone-700">
            The same as the shipping address
          </p>
        ) : (
          <AddressText address={billingAddress} />
        )}
      </div>
    </div>
  );
}
