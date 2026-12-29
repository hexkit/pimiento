'use client';

import {
  type TaxRequirement,
  type TaxRequirementStep,
} from '@pimiento/backend-http';

import { TextAreaField } from '../../common/components/TextAreaField.tsx';
import { createTaxRequirement } from '../actions/createTaxRequirement.ts';
import { updateTaxRequirement } from '../actions/updateTaxRequirement.ts';
import { findChoiceLabel } from '../calculations/findChoiceLabel.ts';
import { taxRequirementActorChoices } from '../data/taxRequirementActorChoices.ts';
import { taxRequirementScopeChoices } from '../data/taxRequirementScopeChoices.ts';
import {
  MAXIMUM_TAX_REQUIREMENT_STEP_COUNT,
  MAXIMUM_TAX_TEXT_LENGTH,
} from '../models/taxAdministrationLimits.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';
import { TaxForm } from './TaxForm.tsx';
import { TaxListField } from './TaxListField.tsx';
import { TaxNameField } from './TaxNameField.tsx';
import { TaxScopeText } from './TaxScopeText.tsx';

interface TaxRequirementFormProps {
  storeId: string;
  taxRequirement?: TaxRequirement;
}

const NEW_STEP: TaxRequirementStep = {
  actor: 'buyer',
  instructions: null,
  name: '',
};
const SCOPE_LABEL: string = 'When is it met?';

export function TaxRequirementForm({
  storeId,
  taxRequirement,
}: TaxRequirementFormProps): React.JSX.Element {
  const isCreation: boolean = taxRequirement === undefined;

  return (
    <TaxForm
      action={isCreation ? createTaxRequirement : updateTaxRequirement}
      hiddenFields={{
        storeId,
        ...(taxRequirement === undefined ? {} : { id: taxRequirement.id }),
      }}
      invalidRequestMessage="Give the tax requirement and each step a name of 1 to 128 characters."
      isCreation={isCreation}
      renderFields={(): React.JSX.Element => (
        <>
          <TaxNameField
            defaultValue={taxRequirement?.name ?? ''}
            hint="1 to 128 characters, such as Valid VAT number."
            label="Tax requirement name"
          />
          {taxRequirement === undefined ? (
            <ExplainedSelectField
              choices={taxRequirementScopeChoices}
              defaultValue="order"
              label={SCOPE_LABEL}
              name="scope"
            />
          ) : (
            <TaxScopeText
              label={SCOPE_LABEL}
              scopeLabel={findChoiceLabel(
                taxRequirementScopeChoices,
                taxRequirement.scope,
              )}
            />
          )}
          <TaxListField
            addLabel="Add a step"
            hint="What has to happen, in order. Optional."
            itemLabel="Step"
            items={taxRequirement?.steps ?? []}
            label="Steps"
            maximumCount={MAXIMUM_TAX_REQUIREMENT_STEP_COUNT}
            name="steps"
            newItem={NEW_STEP}
            renderItem={(
              step: TaxRequirementStep,
              stepPath: string,
            ): React.JSX.Element => (
              <>
                <TaxNameField
                  defaultValue={step.name}
                  hint="Such as Send the certificate."
                  label="Step name"
                  name={`${stepPath}.name`}
                />
                <ExplainedSelectField
                  choices={taxRequirementActorChoices}
                  defaultValue={step.actor}
                  label="Who completes it?"
                  name={`${stepPath}.actor`}
                />
                <TextAreaField
                  defaultValue={step.instructions ?? ''}
                  hint="How to complete it. Optional."
                  label="Instructions"
                  maxLength={MAXIMUM_TAX_TEXT_LENGTH}
                  name={`${stepPath}.instructions`}
                />
              </>
            )}
          />
        </>
      )}
      submitLabel={
        isCreation ? 'Create tax requirement' : 'Save tax requirement'
      }
    />
  );
}
