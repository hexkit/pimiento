import { type TaxZone } from '@pimiento/backend-http';

import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { taxItemSegments } from '../data/taxItemSegments.ts';
import { TaxZoneForm } from './TaxZoneForm.tsx';

interface TaxZoneOverviewProps {
  taxZone: TaxZone;
}

export function TaxZoneOverview({
  taxZone,
}: TaxZoneOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      <Breadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(
              taxZone.storeId,
              taxItemSegments.taxZone,
            ),
            label: 'Tax zones',
          },
          { href: undefined, label: taxZone.name },
        ]}
      />
      <div className="max-w-3xl">
        <Panel
          description="An address is in the tax zone when an included area covers it and no excluded area does."
          heading={taxZone.name}
        >
          <TaxZoneForm storeId={taxZone.storeId} taxZone={taxZone} />
        </Panel>
      </div>
    </div>
  );
}
