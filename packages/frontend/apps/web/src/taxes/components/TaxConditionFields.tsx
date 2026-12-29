'use client';

import { type TaxCondition } from '@pimiento/backend-http';
import { useState } from 'react';

import { CheckboxGroupField } from '../../common/components/CheckboxGroupField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { buildNewTaxCondition } from '../calculations/buildNewTaxCondition.ts';
import { buildTaxItemChoices } from '../calculations/buildTaxItemChoices.ts';
import { taxAttributeSubjectChoices } from '../data/taxAttributeSubjectChoices.ts';
import { taxBuyerKindChoices } from '../data/taxBuyerKindChoices.ts';
import { taxConditionTypeChoices } from '../data/taxConditionTypeChoices.ts';
import { taxPlaceChoices } from '../data/taxPlaceChoices.ts';
import { taxPlaceLevelChoices } from '../data/taxPlaceLevelChoices.ts';
import { taxSupplyKindChoices } from '../data/taxSupplyKindChoices.ts';
import { MAXIMUM_TAX_TEXT_LENGTH } from '../models/taxAdministrationLimits.ts';
import { type TaxChoices } from '../models/TaxChoices.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';
import { TaxAttributeTestFields } from './TaxAttributeTestFields.tsx';
import { TaxCurrencyField } from './TaxCurrencyField.tsx';
import { TaxFlagSelectField } from './TaxFlagSelectField.tsx';
import { TaxNumberRangeFields } from './TaxNumberRangeFields.tsx';

interface TaxConditionFieldsProps {
  choices: TaxChoices;
  condition: TaxCondition;
  conditionPath: string;
}

function TaxConditionValueFields({
  choices,
  condition,
  conditionPath,
}: TaxConditionFieldsProps): React.JSX.Element {
  switch (condition.type) {
    case 'attribute':
      return (
        <>
          <ExplainedSelectField
            choices={taxAttributeSubjectChoices}
            defaultValue={condition.subject}
            label="Whose detail?"
            name={`${conditionPath}.subject`}
          />
          <TextField
            autoComplete="off"
            defaultValue={condition.key}
            hint="The name your developers give it, such as purchase_cost."
            label="Detail"
            maxLength={MAXIMUM_TAX_TEXT_LENGTH}
            name={`${conditionPath}.key`}
            type="text"
          />
          <TaxAttributeTestFields
            test={condition.test}
            testPath={`${conditionPath}.test`}
          />
        </>
      );
    case 'buyer-kind':
      return (
        <ExplainedSelectField
          choices={taxBuyerKindChoices}
          defaultValue={condition.buyerKind}
          label="The buyer is"
          name={`${conditionPath}.buyerKind`}
        />
      );
    case 'order-amount':
      return (
        <>
          <TaxNumberRangeFields path={conditionPath} range={condition.range} />
          <TaxCurrencyField
            currencies={choices.currencies}
            currencyCode={condition.currencyCode}
            name={`${conditionPath}.currencyCode`}
          />
        </>
      );
    case 'place':
      return (
        <>
          <ExplainedSelectField
            choices={taxPlaceChoices}
            defaultValue={condition.place}
            label="Which address?"
            name={`${conditionPath}.place`}
          />
          <TaxFlagSelectField
            defaultValue={condition.isNegated}
            falseLabel="In one of these tax zones"
            label="It is"
            name={`${conditionPath}.isNegated`}
            trueLabel="In none of these tax zones"
          />
          <CheckboxGroupField
            choices={buildTaxItemChoices(
              choices.taxZones,
              condition.taxZoneIds,
            )}
            defaultValues={condition.taxZoneIds}
            emptyText="This store has no tax zones yet."
            label="Tax zones"
            name={`${conditionPath}.taxZoneIds`}
          />
        </>
      );
    case 'same-place':
      return (
        <>
          <ExplainedSelectField
            choices={taxPlaceChoices}
            defaultValue={condition.firstPlace}
            label="First address"
            name={`${conditionPath}.firstPlace`}
          />
          <ExplainedSelectField
            choices={taxPlaceChoices}
            defaultValue={condition.secondPlace}
            label="Second address"
            name={`${conditionPath}.secondPlace`}
          />
          <TaxFlagSelectField
            defaultValue={condition.isNegated}
            falseLabel="In the same one"
            label="They are"
            name={`${conditionPath}.isNegated`}
            trueLabel="In different ones"
          />
          <ExplainedSelectField
            choices={taxPlaceLevelChoices}
            defaultValue={condition.level}
            label="Compare by"
            name={`${conditionPath}.level`}
          />
        </>
      );
    case 'supply-kind':
      return (
        <CheckboxGroupField
          choices={taxSupplyKindChoices}
          defaultValues={condition.supplyKinds}
          emptyText=""
          label="It is"
          name={`${conditionPath}.supplyKinds`}
        />
      );
  }
}

export function TaxConditionFields({
  choices,
  condition: initialCondition,
  conditionPath,
}: TaxConditionFieldsProps): React.JSX.Element {
  const [condition, setCondition] = useState<TaxCondition>(initialCondition);

  return (
    <div className="space-y-4">
      <ExplainedSelectField
        choices={taxConditionTypeChoices}
        defaultValue={condition.type}
        label="About"
        name={`${conditionPath}.type`}
        onChange={(type: TaxCondition['type']) => {
          setCondition(buildNewTaxCondition(type, choices.currencies));
        }}
      />
      <TaxConditionValueFields
        choices={choices}
        condition={condition}
        conditionPath={conditionPath}
        key={condition.type}
      />
    </div>
  );
}
