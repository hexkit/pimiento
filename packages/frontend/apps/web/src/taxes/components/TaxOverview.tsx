import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { proposeTaxRuleRank } from '../calculations/proposeTaxRuleRank.ts';
import { taxItemSegments } from '../data/taxItemSegments.ts';
import { type TaxAdministration } from '../models/TaxAdministration.ts';
import { TaxRelationsForm } from './TaxRelationsForm.tsx';
import { TaxRuleForm } from './TaxRuleForm.tsx';
import { TaxRuleList } from './TaxRuleList.tsx';
import { TaxSettingsForm } from './TaxSettingsForm.tsx';

interface TaxOverviewProps {
  taxAdministration: TaxAdministration;
}

export function TaxOverview({
  taxAdministration: { choices, tax, taxRules },
}: TaxOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      <Breadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(tax.storeId, taxItemSegments.tax),
            label: 'Taxes',
          },
          { href: undefined, label: tax.name },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          description="Read from the lowest rank to the highest. The first one that matches decides."
          heading="Tax rules"
          isWide
        >
          <TaxRuleList choices={choices} tax={tax} taxRules={taxRules} />
        </Panel>
        <Panel heading="New tax rule">
          <TaxRuleForm
            choices={choices}
            proposedRank={proposeTaxRuleRank(taxRules)}
            tax={tax}
          />
        </Panel>
        {tax.scope === 'order' ? null : (
          <Panel
            description="How it combines with other taxes on the same item."
            heading="Relations"
            isWide
          >
            <TaxRelationsForm choices={choices} tax={tax} />
          </Panel>
        )}
        <Panel heading="Settings">
          <TaxSettingsForm tax={tax} taxZones={choices.taxZones} />
        </Panel>
      </div>
    </div>
  );
}
