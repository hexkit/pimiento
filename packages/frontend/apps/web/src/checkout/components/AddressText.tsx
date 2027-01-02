import { type CartAddress } from '@pimiento/backend-http';

import { listAddressLines } from '../calculations/listAddressLines.ts';

interface AddressTextProps {
  address: CartAddress;
}

export function AddressText({ address }: AddressTextProps): React.JSX.Element {
  return (
    <address className="text-sm wrap-anywhere whitespace-pre-line text-stone-700 not-italic">
      {listAddressLines(address).join('\n')}
    </address>
  );
}
