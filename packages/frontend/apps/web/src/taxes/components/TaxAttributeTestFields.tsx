'use client';

import { type TaxAttributeTest } from '@pimiento/backend-http';
import { useState } from 'react';

import { TextListField } from '../../common/components/TextListField.tsx';
import { type ListFieldItem } from '../../common/models/ListFieldItem.ts';
import { taxAttributeTestTypeChoices } from '../data/taxAttributeTestTypeChoices.ts';
import {
  MAXIMUM_TAX_CONDITION_TEXT_COUNT,
  MAXIMUM_TAX_TEXT_LENGTH,
} from '../models/taxAdministrationLimits.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';
import { TaxFlagSelectField } from './TaxFlagSelectField.tsx';
import { TaxNumberRangeFields } from './TaxNumberRangeFields.tsx';

interface TaxAttributeTestFieldsProps {
  test: TaxAttributeTest;
  testPath: string;
}

const NEW_TESTS: Readonly<Record<TaxAttributeTest['type'], TaxAttributeTest>> =
  {
    flag: { flag: true, type: 'flag' },
    number: { range: { from: null, to: null }, type: 'number' },
    presence: { isPresent: true, type: 'presence' },
    text: { isNegated: false, type: 'text', values: [] },
  };

function TaxAttributeTestValueFields({
  test,
  testPath,
}: TaxAttributeTestFieldsProps): React.JSX.Element {
  switch (test.type) {
    case 'flag':
      return (
        <TaxFlagSelectField
          defaultValue={test.flag}
          falseLabel="No"
          label="Answer"
          name={`${testPath}.flag`}
          trueLabel="Yes"
        />
      );
    case 'number':
      return <TaxNumberRangeFields path={testPath} range={test.range} />;
    case 'presence':
      return (
        <TaxFlagSelectField
          defaultValue={test.isPresent}
          falseLabel="Not known"
          label="It is"
          name={`${testPath}.isPresent`}
          trueLabel="Known"
        />
      );
    case 'text':
      return (
        <>
          <TaxFlagSelectField
            defaultValue={test.isNegated}
            falseLabel="One of these texts"
            label="It is"
            name={`${testPath}.isNegated`}
            trueLabel="None of these texts"
          />
          <TextListField
            addLabel="Add a text"
            hint="Written exactly as your developers send them."
            itemLabel="Text"
            items={test.values.map((text: string): ListFieldItem => ({
              id: '',
              text,
            }))}
            label="Texts"
            maximumCount={MAXIMUM_TAX_CONDITION_TEXT_COUNT}
            maxLength={MAXIMUM_TAX_TEXT_LENGTH}
            minimumCount={1}
            name={`${testPath}.values`}
            type="text"
          />
        </>
      );
  }
}

export function TaxAttributeTestFields({
  test: initialTest,
  testPath,
}: TaxAttributeTestFieldsProps): React.JSX.Element {
  const [test, setTest] = useState<TaxAttributeTest>(initialTest);

  return (
    <>
      <ExplainedSelectField
        choices={taxAttributeTestTypeChoices}
        defaultValue={test.type}
        label="What about it?"
        name={`${testPath}.type`}
        onChange={(type: TaxAttributeTest['type']) => {
          setTest(NEW_TESTS[type]);
        }}
      />
      <TaxAttributeTestValueFields
        key={test.type}
        test={test}
        testPath={testPath}
      />
    </>
  );
}
