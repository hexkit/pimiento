import { type Tax, type TaxZone } from '@pimiento/backend-http';
import Link from 'next/link';

import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { TaxCreationForm } from './TaxCreationForm.tsx';
import { TaxItemDirectory } from './TaxItemDirectory.tsx';

interface TaxDirectoryProps {
  storeId: string;
  taxPage: TaxItemPage<Tax>;
  taxZones: readonly TaxZone[];
}

export function TaxDirectory({
  storeId,
  taxPage,
  taxZones,
}: TaxDirectoryProps): React.JSX.Element {
  const taxZonesLink: React.JSX.Element = (
    <Link
      className="font-semibold text-purple-700 underline hover:text-purple-900"
      href={buildStoreSectionHref(storeId, 'taxes/zones')}
    >
      Create a tax zone
    </Link>
  );

  return (
    <TaxItemDirectory
      creationForm={
        taxZones.length === 0 ? (
          <p className="text-sm text-stone-600">
            {taxZonesLink} first: every tax applies in one.
          </p>
        ) : (
          <TaxCreationForm storeId={storeId} taxZones={taxZones} />
        )
      }
      description="Each tax applies in a tax zone, and its tax rules say how much it is. Sorted by name."
      emptyMessage={
        <div className="space-y-2">
          <p>This store has no taxes yet, so it charges none. To set one up:</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>{taxZonesLink}, the places where the tax applies.</li>
            <li>Create a tax in that tax zone, such as Spanish VAT.</li>
            <li>Open the tax and add its tax rules, such as 21%.</li>
          </ol>
        </div>
      }
      heading="Taxes"
      kind="tax"
      storeId={storeId}
      taxItemPage={taxPage}
    />
  );
}
