import { type TaxZone } from '@pimiento/backend-http';

import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { TaxItemDirectory } from './TaxItemDirectory.tsx';
import { TaxZoneForm } from './TaxZoneForm.tsx';

interface TaxZoneDirectoryProps {
  storeId: string;
  taxZonePage: TaxItemPage<TaxZone>;
}

export function TaxZoneDirectory({
  storeId,
  taxZonePage,
}: TaxZoneDirectoryProps): React.JSX.Element {
  return (
    <TaxItemDirectory
      creationForm={<TaxZoneForm storeId={storeId} />}
      description="The places where a tax applies, such as a country without some of its provinces. Sorted by name."
      emptyMessage="This store has no tax zones yet. Create the first one."
      heading="Tax zones"
      kind="taxZone"
      storeId={storeId}
      taxItemPage={taxZonePage}
    />
  );
}
