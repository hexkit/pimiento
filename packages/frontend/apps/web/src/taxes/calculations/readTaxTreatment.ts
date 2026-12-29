import {
  type TaxBracket,
  type TaxBracketMode,
  type TaxDecimal,
  type TaxedTreatmentCreation,
  type TaxRateCreation,
  type TaxTreatmentCreation,
  type UntaxedCategory,
  type UntaxedTreatmentCreation,
} from '@pimiento/backend-http';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { parsePriceAmount } from '../../prices/calculations/parsePriceAmount.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { taxBracketModeChoices } from '../data/taxBracketModeChoices.ts';
import { taxTreatmentKindChoicesByScope } from '../data/taxTreatmentKindChoicesByScope.ts';
import { untaxedCategoryChoices } from '../data/untaxedCategoryChoices.ts';
import { type TaxTreatmentKind } from '../models/TaxTreatmentKind.ts';
import { parsePercentage } from './parsePercentage.ts';
import { readTaxBracket } from './readTaxBracket.ts';
import { readTaxChoice } from './readTaxChoice.ts';
import { readTaxFlag } from './readTaxFlag.ts';
import { readTaxListItems } from './readTaxListItems.ts';

function readBracketsRate(formData: FormData): TaxRateCreation | undefined {
  const [firstBracket, ...otherBrackets]: TaxBracket[] =
    readTaxListItems(formData, 'treatment.brackets', readTaxBracket) ?? [];
  const mode: TaxBracketMode | undefined = readTaxChoice(
    formData,
    'treatment.bracketMode',
    taxBracketModeChoices,
  );

  return firstBracket === undefined || mode === undefined
    ? undefined
    : {
        brackets: [firstBracket, ...otherBrackets],
        currencyCode: readFormText(formData, 'treatment.currencyCode'),
        mode,
        type: 'brackets',
      };
}

function readFlatRate(formData: FormData): TaxRateCreation | undefined {
  const rate: TaxDecimal | undefined = parsePercentage(
    readFormText(formData, 'treatment.rate'),
  );

  return rate === undefined ? undefined : { rate, type: 'flat' };
}

function readPercentageTreatment(
  formData: FormData,
  rate: TaxRateCreation | undefined,
): TaxedTreatmentCreation | undefined {
  const baseText: string | null = readNullableFormText(
    formData,
    'treatment.baseMultiplier',
  );
  const baseMultiplier: TaxDecimal | null | undefined =
    baseText === null ? null : parsePercentage(baseText);

  return rate === undefined || baseMultiplier === undefined
    ? undefined
    : {
        formula: {
          baseMultiplier,
          deductionAttributeKey: readNullableFormText(
            formData,
            'treatment.deductionAttributeKey',
          ),
          rate,
          rateIncludesItself: readTaxFlag(
            formData,
            'treatment.rateIncludesItself',
          ),
          type: 'percentage',
        },
        type: 'taxed',
      };
}

function readAmountTreatment(
  formData: FormData,
  kind: 'order-fee' | 'unit',
): TaxedTreatmentCreation | undefined {
  const amount: TaxDecimal | undefined = parsePriceAmount(
    readFormText(formData, 'treatment.amount'),
  );

  if (amount === undefined) {
    return undefined;
  }

  const currencyCode: string = readFormText(formData, 'treatment.currencyCode');

  return {
    formula:
      kind === 'unit'
        ? {
            amount,
            currencyCode,
            type: kind,
            unitsAttributeKey: readNullableFormText(
              formData,
              'treatment.unitsAttributeKey',
            ),
          }
        : { amount, currencyCode, type: kind },
    type: 'taxed',
  };
}

function readUntaxedTreatment(
  formData: FormData,
): UntaxedTreatmentCreation | undefined {
  const category: UntaxedCategory | undefined = readTaxChoice(
    formData,
    'treatment.category',
    untaxedCategoryChoices,
  );

  return category === undefined
    ? undefined
    : {
        category,
        reason: readNullableFormText(formData, 'treatment.reason'),
        reasonCode: readNullableFormText(formData, 'treatment.reasonCode'),
        type: 'untaxed',
      };
}

export function readTaxTreatment(
  formData: FormData,
): TaxTreatmentCreation | undefined {
  const kind: TaxTreatmentKind | undefined = readTaxChoice(
    formData,
    'treatment.kind',
    [
      ...taxTreatmentKindChoicesByScope.line,
      ...taxTreatmentKindChoicesByScope.order,
    ],
  );

  switch (kind) {
    case 'brackets':
      return readPercentageTreatment(formData, readBracketsRate(formData));
    case 'follow-items':
      return { type: kind };
    case 'order-fee':
    case 'unit':
      return readAmountTreatment(formData, kind);
    case 'percentage':
      return readPercentageTreatment(formData, readFlatRate(formData));
    case 'untaxed':
      return readUntaxedTreatment(formData);
    case undefined:
      return undefined;
  }
}
