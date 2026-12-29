import {
  type TaxConditionCreation,
  type TaxRuleCreation,
  type TaxTreatmentCreation,
} from '@pimiento/backend-http';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { readTaxCondition } from './readTaxCondition.ts';
import { readTaxListItems } from './readTaxListItems.ts';
import { readTaxName } from './readTaxName.ts';
import { readTaxTreatment } from './readTaxTreatment.ts';

const RANK_PATTERN: RegExp = /^\d+$/;

export function readTaxRuleCreation(
  formData: FormData,
): TaxRuleCreation | undefined {
  const conditions: TaxConditionCreation[] | undefined = readTaxListItems(
    formData,
    'conditions',
    readTaxCondition,
  );
  const rankText: string = readFormText(formData, 'rank').trim();
  const treatment: TaxTreatmentCreation | undefined =
    readTaxTreatment(formData);

  return conditions === undefined ||
    treatment === undefined ||
    !RANK_PATTERN.test(rankText)
    ? undefined
    : {
        match: {
          conditions,
          taxClassIds: readFormTexts(formData, 'taxClassIds'),
          taxRequirementIds: readFormTexts(formData, 'taxRequirementIds'),
        },
        name: readTaxName(formData),
        rank: Number(rankText),
        treatment,
        validity: {
          from: readNullableFormText(formData, 'validFrom'),
          to: readNullableFormText(formData, 'validTo'),
        },
      };
}
