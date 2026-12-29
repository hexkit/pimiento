import { type Tax, type TaxRule } from '@pimiento/backend-http';

import { EditDisclosure } from '../../common/components/EditDisclosure.tsx';
import { deleteTaxRule } from '../actions/deleteTaxRule.ts';
import { describeTaxRule } from '../calculations/describeTaxRule.ts';
import { type TaxChoices } from '../models/TaxChoices.ts';
import { TaxDeletionButton } from './TaxDeletionButton.tsx';
import { TaxRuleForm } from './TaxRuleForm.tsx';

interface TaxRuleListProps {
  choices: TaxChoices;
  tax: Tax;
  taxRules: readonly TaxRule[];
}

export function TaxRuleList({
  choices,
  tax,
  taxRules,
}: TaxRuleListProps): React.JSX.Element {
  if (taxRules.length === 0) {
    return (
      <p className="text-sm text-stone-600">
        This tax applies to nothing until it has a tax rule. Create the first
        one.
      </p>
    );
  }

  return (
    <ol className="divide-y divide-stone-200">
      {taxRules.map((taxRule: TaxRule): React.JSX.Element => (
        <li className="space-y-3 py-3" key={taxRule.id}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 basis-56 gap-3">
              <span className="shrink-0 self-start rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-semibold text-stone-700">
                <span className="sr-only">Rank </span>
                {taxRule.rank}
              </span>
              <div className="min-w-0 space-y-1">
                <p className="font-medium wrap-anywhere">{taxRule.name}</p>
                <p className="text-sm wrap-anywhere text-stone-600">
                  {describeTaxRule(taxRule, tax.scope, choices)}
                </p>
              </div>
            </div>
            <TaxDeletionButton
              action={deleteTaxRule}
              fields={{
                storeId: taxRule.storeId,
                taxId: taxRule.taxId,
                taxRuleId: taxRule.id,
              }}
              itemName={taxRule.name}
              prompt={`Delete “${taxRule.name}”?`}
            />
          </div>
          <EditDisclosure itemName={taxRule.name}>
            <TaxRuleForm
              choices={choices}
              proposedRank={taxRule.rank}
              tax={tax}
              taxRule={taxRule}
            />
          </EditDisclosure>
        </li>
      ))}
    </ol>
  );
}
