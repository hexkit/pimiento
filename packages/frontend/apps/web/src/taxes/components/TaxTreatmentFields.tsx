'use client';

import {
  type Currency,
  type TaxBracket,
  type TaxBracketsRate,
  type TaxFormula,
  type TaxPercentageFormula,
  type TaxRate,
  type TaxScope,
  type TaxTreatment,
} from '@pimiento/backend-http';
import { useState } from 'react';

import { FieldPair } from '../../common/components/FieldPair.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { formatPriceAmount } from '../../prices/calculations/formatPriceAmount.ts';
import { formatPercentage } from '../calculations/formatPercentage.ts';
import { getTaxTreatmentKind } from '../calculations/getTaxTreatmentKind.ts';
import { taxBracketModeChoices } from '../data/taxBracketModeChoices.ts';
import { taxTreatmentKindChoicesByScope } from '../data/taxTreatmentKindChoicesByScope.ts';
import { untaxedCategoryChoices } from '../data/untaxedCategoryChoices.ts';
import {
  MAXIMUM_TAX_BRACKET_COUNT,
  MAXIMUM_TAX_TEXT_LENGTH,
} from '../models/taxAdministrationLimits.ts';
import { type TaxTreatmentKind } from '../models/TaxTreatmentKind.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';
import { TaxCurrencyField } from './TaxCurrencyField.tsx';
import { TaxListField } from './TaxListField.tsx';
import { TaxNumberField } from './TaxNumberField.tsx';
import { TaxPercentageBaseFields } from './TaxPercentageBaseFields.tsx';

interface TaxTreatmentFieldsProps {
  currencies: readonly Currency[];
  scope: TaxScope;
  treatment: TaxTreatment | undefined;
}

interface TaxTreatmentValueFieldsProps {
  currencies: readonly Currency[];
  kind: TaxTreatmentKind;
  treatment: TaxTreatment | undefined;
}

const DEFAULT_KINDS: Readonly<Record<TaxScope, TaxTreatmentKind>> = {
  line: 'percentage',
  order: 'order-fee',
};

const FIRST_BRACKET: TaxBracket = {
  from: { decimals: 0, value: 0 },
  rate: { decimals: 2, value: 0 },
};

function BracketsFields({
  currencies,
  rate,
}: {
  currencies: readonly Currency[];
  rate: TaxRate | undefined;
}): React.JSX.Element {
  const bracketsRate: TaxBracketsRate | undefined =
    rate?.type === 'brackets' ? rate : undefined;

  return (
    <>
      <ExplainedSelectField
        choices={taxBracketModeChoices}
        defaultValue={bracketsRate?.mode ?? 'whole'}
        label="How do the brackets work?"
        name="treatment.bracketMode"
      />
      <TaxCurrencyField
        currencies={currencies}
        currencyCode={bracketsRate?.currencyCode}
        name="treatment.currencyCode"
      />
      <TaxListField
        addLabel="Add a bracket"
        hint="By the price of one unit, from the lowest. The first starts at 0."
        itemLabel="Bracket"
        items={bracketsRate?.brackets ?? [FIRST_BRACKET]}
        label="Brackets"
        maximumCount={MAXIMUM_TAX_BRACKET_COUNT}
        minimumCount={1}
        name="treatment.brackets"
        newItem={undefined}
        renderItem={(
          bracket: TaxBracket | undefined,
          bracketPath: string,
        ): React.JSX.Element => (
          <FieldPair>
            <TaxNumberField
              defaultValue={
                bracket === undefined ? '' : formatPriceAmount(bracket.from)
              }
              kind="amount"
              label="From"
              name={`${bracketPath}.from`}
            />
            <TaxNumberField
              defaultValue={
                bracket === undefined ? '' : formatPercentage(bracket.rate)
              }
              kind="percentage"
              label="Rate (%)"
              name={`${bracketPath}.rate`}
            />
          </FieldPair>
        )}
      />
    </>
  );
}

function AmountFields({
  currencies,
  formula,
  hint,
}: {
  currencies: readonly Currency[];
  formula: Exclude<TaxFormula, TaxPercentageFormula> | undefined;
  hint: string;
}): React.JSX.Element {
  return (
    <FieldPair>
      <TaxNumberField
        defaultValue={
          formula === undefined ? '' : formatPriceAmount(formula.amount)
        }
        hint={hint}
        kind="amount"
        label="Amount"
        name="treatment.amount"
      />
      <TaxCurrencyField
        currencies={currencies}
        currencyCode={formula?.currencyCode}
        name="treatment.currencyCode"
      />
    </FieldPair>
  );
}

function TaxTreatmentValueFields({
  currencies,
  kind,
  treatment,
}: TaxTreatmentValueFieldsProps): React.JSX.Element | null {
  const formula: TaxFormula | undefined =
    treatment?.type === 'taxed' ? treatment.formula : undefined;
  const percentageFormula: TaxPercentageFormula | undefined =
    formula?.type === 'percentage' ? formula : undefined;

  switch (kind) {
    case 'brackets':
      return (
        <>
          <BracketsFields
            currencies={currencies}
            rate={percentageFormula?.rate}
          />
          <TaxPercentageBaseFields formula={percentageFormula} />
        </>
      );
    case 'follow-items':
      return null;
    case 'order-fee':
      return (
        <AmountFields
          currencies={currencies}
          formula={formula?.type === 'order-fee' ? formula : undefined}
          hint="For each order."
        />
      );
    case 'percentage':
      return (
        <>
          <TaxNumberField
            defaultValue={
              percentageFormula?.rate.type === 'flat'
                ? formatPercentage(percentageFormula.rate.rate)
                : ''
            }
            hint="Such as 21 or 5.2."
            kind="percentage"
            label="Rate (%)"
            name="treatment.rate"
          />
          <TaxPercentageBaseFields formula={percentageFormula} />
        </>
      );
    case 'unit':
      return (
        <>
          <AmountFields
            currencies={currencies}
            formula={formula?.type === 'unit' ? formula : undefined}
            hint="For each unit."
          />
          <TextField
            autoComplete="off"
            defaultValue={
              formula?.type === 'unit' ? (formula.unitsAttributeKey ?? '') : ''
            }
            hint="A detail of the item with the units, such as alcohol_litres. Empty to use the quantity bought."
            isRequired={false}
            label="Units"
            maxLength={MAXIMUM_TAX_TEXT_LENGTH}
            name="treatment.unitsAttributeKey"
            type="text"
          />
        </>
      );
    case 'untaxed':
      return (
        <>
          <ExplainedSelectField
            choices={untaxedCategoryChoices}
            defaultValue={
              treatment?.type === 'untaxed' ? treatment.category : 'exempt'
            }
            label="Why is there no tax?"
            name="treatment.category"
          />
          <TextField
            autoComplete="off"
            defaultValue={
              treatment?.type === 'untaxed' ? (treatment.reason ?? '') : ''
            }
            hint="A text for the invoice. Optional."
            isRequired={false}
            label="Reason"
            maxLength={MAXIMUM_TAX_TEXT_LENGTH}
            name="treatment.reason"
            type="text"
          />
          <TextField
            autoComplete="off"
            defaultValue={
              treatment?.type === 'untaxed' ? (treatment.reasonCode ?? '') : ''
            }
            hint="A code for electronic invoices, such as VATEX-EU-IC. Optional."
            isRequired={false}
            label="Reason code"
            maxLength={MAXIMUM_TAX_TEXT_LENGTH}
            name="treatment.reasonCode"
            type="text"
          />
        </>
      );
  }
}

export function TaxTreatmentFields({
  currencies,
  scope,
  treatment,
}: TaxTreatmentFieldsProps): React.JSX.Element {
  const [kind, setKind] = useState<TaxTreatmentKind>(() =>
    treatment === undefined
      ? DEFAULT_KINDS[scope]
      : getTaxTreatmentKind(treatment),
  );

  return (
    <fieldset className="space-y-4">
      <legend className="sr-only">Tax</legend>
      <ExplainedSelectField
        choices={taxTreatmentKindChoicesByScope[scope]}
        defaultValue={kind}
        label="How much is the tax?"
        name="treatment.kind"
        onChange={setKind}
      />
      <div className="space-y-4" key={kind}>
        <TaxTreatmentValueFields
          currencies={currencies}
          kind={kind}
          treatment={treatment}
        />
      </div>
    </fieldset>
  );
}
