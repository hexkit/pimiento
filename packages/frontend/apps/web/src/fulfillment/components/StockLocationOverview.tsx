import { type StockLocation } from '@pimiento/backend-http';

import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { describeStockLocationAddress } from '../calculations/describeStockLocationAddress.ts';
import { StockLocationForm } from './StockLocationForm.tsx';

interface StockLocationOverviewProps {
  stockLocation: StockLocation;
}

export function StockLocationOverview({
  stockLocation,
}: StockLocationOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      <Breadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(
              stockLocation.storeId,
              'stock-locations',
            ),
            label: 'Stock locations',
          },
          { href: undefined, label: stockLocation.name },
        ]}
      />
      <div className="max-w-xl">
        <Panel
          description={describeStockLocationAddress(stockLocation.address)}
          heading={stockLocation.name}
        >
          <StockLocationForm
            stockLocation={stockLocation}
            storeId={stockLocation.storeId}
          />
        </Panel>
      </div>
    </div>
  );
}
