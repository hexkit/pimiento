import { type TaxRequirement } from '@pimiento/backend-http';

import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { taxItemSegments } from '../data/taxItemSegments.ts';
import { TaxRequirementForm } from './TaxRequirementForm.tsx';

interface TaxRequirementOverviewProps {
  taxRequirement: TaxRequirement;
}

export function TaxRequirementOverview({
  taxRequirement,
}: TaxRequirementOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      <Breadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(
              taxRequirement.storeId,
              taxItemSegments.taxRequirement,
            ),
            label: 'Tax requirements',
          },
          { href: undefined, label: taxRequirement.name },
        ]}
      />
      <div className="max-w-3xl">
        <Panel
          description="The steps to complete before the tax rules that need it apply."
          heading={taxRequirement.name}
        >
          <TaxRequirementForm
            storeId={taxRequirement.storeId}
            taxRequirement={taxRequirement}
          />
        </Panel>
      </div>
    </div>
  );
}
