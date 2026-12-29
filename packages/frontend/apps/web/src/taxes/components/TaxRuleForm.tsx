'use client';

import { type Tax, type TaxRule } from '@pimiento/backend-http';

import { CheckboxGroupField } from '../../common/components/CheckboxGroupField.tsx';
import { FieldPair } from '../../common/components/FieldPair.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { createTaxRule } from '../actions/createTaxRule.ts';
import { updateTaxRule } from '../actions/updateTaxRule.ts';
import { buildTaxItemChoices } from '../calculations/buildTaxItemChoices.ts';
import { describeTaxAdministrationFailure } from '../calculations/describeTaxAdministrationFailure.ts';
import { type TaxChoices } from '../models/TaxChoices.ts';
import { TaxConditionsField } from './TaxConditionsField.tsx';
import { TaxForm } from './TaxForm.tsx';
import { TaxNameField } from './TaxNameField.tsx';
import { TaxTreatmentFields } from './TaxTreatmentFields.tsx';

interface TaxRuleFormProps {
  choices: TaxChoices;
  proposedRank: number;
  tax: Tax;
  taxRule?: TaxRule;
}

export function TaxRuleForm({
  choices,
  proposedRank,
  tax,
  taxRule,
}: TaxRuleFormProps): React.JSX.Element {
  const isCreation: boolean = taxRule === undefined;
  const isAdvanced: boolean =
    taxRule !== undefined &&
    (taxRule.match.conditions.length > 0 ||
      taxRule.match.taxRequirementIds.length > 0);

  return (
    <TaxForm
      action={isCreation ? createTaxRule : updateTaxRule}
      hiddenFields={{
        storeId: tax.storeId,
        taxId: tax.id,
        ...(taxRule === undefined ? {} : { taxRuleId: taxRule.id }),
      }}
      invalidRequestMessage="Check the tax rule: complete every condition, start the brackets at 0 and go up, and end the dates after they start."
      isCreation={isCreation}
      renderFields={(
        failureCode: HttpApiFailureCode | undefined,
      ): React.JSX.Element => (
        <>
          <TaxNameField
            defaultValue={taxRule?.name ?? ''}
            hint="1 to 128 characters, such as Reduced rate."
            label="Tax rule name"
          />
          <TextField
            autoComplete="off"
            defaultValue={String(taxRule?.rank ?? proposedRank)}
            {...(failureCode === 'tax-rule-rank-already-used'
              ? { error: describeTaxAdministrationFailure(failureCode) }
              : {})}
            hint="Tax rules are read from the lowest rank to the highest, and the first one that matches decides."
            label="Rank"
            min={0}
            name="rank"
            step={1}
            type="number"
          />
          <TaxTreatmentFields
            currencies={choices.currencies}
            scope={tax.scope}
            treatment={taxRule?.treatment}
          />
          <CheckboxGroupField
            choices={buildTaxItemChoices(
              choices.taxClasses,
              taxRule?.match.taxClassIds ?? [],
            )}
            defaultValues={taxRule?.match.taxClassIds ?? []}
            emptyText="This store has no tax classes yet, so the tax rule is for every item."
            label="Tax classes (choose none for every item)"
            name="taxClassIds"
          />
          <FieldPair>
            <TextField
              autoComplete="off"
              defaultValue={taxRule?.validity.from ?? ''}
              hint="First day. Empty if it already applies."
              isRequired={false}
              label="Applies from"
              name="validFrom"
              type="date"
            />
            <TextField
              autoComplete="off"
              defaultValue={taxRule?.validity.to ?? ''}
              hint="First day without it. Empty for no end."
              isRequired={false}
              label="Stops applying on"
              name="validTo"
              type="date"
            />
          </FieldPair>
          <details open={isAdvanced}>
            <summary className="cursor-pointer text-sm font-semibold text-purple-700 hover:text-purple-900">
              Advanced
            </summary>
            <div className="mt-3 space-y-4">
              <TaxConditionsField
                choices={choices}
                conditions={taxRule?.match.conditions ?? []}
                hint="The tax rule applies only when all hold."
                name="conditions"
              />
              <CheckboxGroupField
                choices={buildTaxItemChoices(
                  choices.taxRequirements,
                  taxRule?.match.taxRequirementIds ?? [],
                )}
                defaultValues={taxRule?.match.taxRequirementIds ?? []}
                emptyText="This store has no tax requirements."
                label="Tax requirements (all must be met)"
                name="taxRequirementIds"
              />
            </div>
          </details>
        </>
      )}
      submitLabel={isCreation ? 'Create tax rule' : 'Save tax rule'}
    />
  );
}
