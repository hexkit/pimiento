import { type Currency } from '@pimiento/backend-http';
import Link from 'next/link';

import { Alert } from '../../common/components/Alert.tsx';
import { PriceRegionForm } from './PriceRegionForm.tsx';

interface PriceRegionCreationPanelProps {
  currencies: readonly Currency[];
  storeId: string;
}

export function PriceRegionCreationPanel({
  currencies,
  storeId,
}: PriceRegionCreationPanelProps): React.JSX.Element {
  if (currencies.length === 0) {
    return (
      <Alert tone="info">
        <p>
          A price region needs a currency, and there are no currencies yet. An
          admin can add one in{' '}
          <Link className="font-semibold underline" href="/admin/currencies">
            Currencies
          </Link>
          .
        </p>
      </Alert>
    );
  }

  return <PriceRegionForm currencies={currencies} storeId={storeId} />;
}
