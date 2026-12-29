'use client';

import { type Tax, type TaxRelation } from '@pimiento/backend-http';

import { SelectField } from '../../common/components/SelectField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { updateTaxRelations } from '../actions/updateTaxRelations.ts';
import { taxRelationKindChoices } from '../data/taxRelationKindChoices.ts';
import { MAXIMUM_TAX_RELATION_COUNT } from '../models/taxAdministrationLimits.ts';
import { type TaxChoices } from '../models/TaxChoices.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';
import { TaxConditionsField } from './TaxConditionsField.tsx';
import { TaxForm } from './TaxForm.tsx';
import { TaxListField } from './TaxListField.tsx';

interface TaxRelationsFormProps {
  choices: TaxChoices;
  tax: Tax;
}

export function TaxRelationsForm({
  choices,
  tax,
}: TaxRelationsFormProps): React.JSX.Element {
  const relatedTaxes: Tax[] = choices.taxes.filter(
    ({ id, scope }: Tax): boolean => id !== tax.id && scope === 'line',
  );
  const [firstRelatedTax]: Tax[] = relatedTaxes;

  if (firstRelatedTax === undefined) {
    return (
      <p className="text-sm text-stone-600">
        This store has no other tax to relate it with.
      </p>
    );
  }

  const newRelation: TaxRelation = {
    conditions: [],
    kind: 'base-includes',
    relatedTaxId: firstRelatedTax.id,
  };

  return (
    <TaxForm
      action={updateTaxRelations}
      hiddenFields={{ id: tax.id, storeId: tax.storeId }}
      invalidRequestMessage="Complete every condition of the relations."
      isCreation={false}
      renderFields={(): React.JSX.Element => (
        <TaxListField
          addLabel="Add a relation"
          hint="Only for a tax that depends on another one. Most taxes have none."
          itemLabel="Relation"
          items={tax.relations}
          label="Relations"
          maximumCount={MAXIMUM_TAX_RELATION_COUNT}
          name="relations"
          newItem={newRelation}
          renderItem={(
            relation: TaxRelation,
            relationPath: string,
          ): React.JSX.Element => (
            <>
              <ExplainedSelectField
                choices={taxRelationKindChoices}
                defaultValue={relation.kind}
                label="This tax…"
                name={`${relationPath}.kind`}
              />
              <SelectField
                choices={relatedTaxes.map(
                  ({ id, name }: Tax): SelectChoice => ({
                    label: name,
                    value: id,
                  }),
                )}
                defaultValue={relation.relatedTaxId}
                label="Other tax"
                name={`${relationPath}.relatedTaxId`}
              />
              <TaxConditionsField
                choices={choices}
                conditions={relation.conditions}
                hint="The relation counts only when all hold. With none, it always does."
                name={`${relationPath}.conditions`}
              />
            </>
          )}
        />
      )}
      submitLabel="Save relations"
    />
  );
}
