import { type TaxCondition } from '@pimiento/backend-http';

import { MAXIMUM_TAX_CONDITION_COUNT } from '../models/taxAdministrationLimits.ts';
import { type TaxChoices } from '../models/TaxChoices.ts';
import { TaxConditionFields } from './TaxConditionFields.tsx';
import { TaxListField } from './TaxListField.tsx';

interface TaxConditionsFieldProps {
  choices: TaxChoices;
  conditions: readonly TaxCondition[];
  hint: string;
  name: string;
}

const NEW_CONDITION: TaxCondition = {
  buyerKind: 'business',
  type: 'buyer-kind',
};

export function TaxConditionsField({
  choices,
  conditions,
  hint,
  name,
}: TaxConditionsFieldProps): React.JSX.Element {
  return (
    <TaxListField
      addLabel="Add a condition"
      hint={hint}
      itemLabel="Condition"
      items={conditions}
      label="Conditions"
      maximumCount={MAXIMUM_TAX_CONDITION_COUNT}
      name={name}
      newItem={NEW_CONDITION}
      renderItem={(
        condition: TaxCondition,
        conditionPath: string,
      ): React.JSX.Element => (
        <TaxConditionFields
          choices={choices}
          condition={condition}
          conditionPath={conditionPath}
        />
      )}
    />
  );
}
