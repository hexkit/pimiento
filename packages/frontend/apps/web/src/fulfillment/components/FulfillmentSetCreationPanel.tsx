import { type StockLocation } from '@pimiento/backend-http';
import Link from 'next/link';

import { Alert } from '../../common/components/Alert.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { FulfillmentSetCreationForm } from './FulfillmentSetCreationForm.tsx';

interface FulfillmentSetCreationPanelProps {
  stockLocations: readonly StockLocation[];
  storeId: string;
}

export function FulfillmentSetCreationPanel({
  stockLocations,
  storeId,
}: FulfillmentSetCreationPanelProps): React.JSX.Element {
  if (stockLocations.length === 0) {
    return (
      <Alert tone="info">
        <p>
          The goods of a fulfillment set leave from a stock location.{' '}
          <Link
            className="font-semibold underline"
            href={buildStoreSectionHref(storeId, 'stock-locations')}
          >
            Create a stock location
          </Link>{' '}
          first.
        </p>
      </Alert>
    );
  }

  return (
    <FulfillmentSetCreationForm
      stockLocations={stockLocations}
      storeId={storeId}
    />
  );
}
