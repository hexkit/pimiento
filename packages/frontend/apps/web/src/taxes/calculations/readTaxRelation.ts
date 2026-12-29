import {
  type TaxConditionCreation,
  type TaxRelationCreation,
  type TaxRelationKind,
} from '@pimiento/backend-http';

import { readFormText } from '../../users/calculations/readFormText.ts';
import { taxRelationKindChoices } from '../data/taxRelationKindChoices.ts';
import { readTaxChoice } from './readTaxChoice.ts';
import { readTaxCondition } from './readTaxCondition.ts';
import { readTaxListItems } from './readTaxListItems.ts';

export function readTaxRelation(
  formData: FormData,
  relationPath: string,
): TaxRelationCreation | undefined {
  const conditions: TaxConditionCreation[] | undefined = readTaxListItems(
    formData,
    `${relationPath}.conditions`,
    readTaxCondition,
  );
  const kind: TaxRelationKind | undefined = readTaxChoice(
    formData,
    `${relationPath}.kind`,
    taxRelationKindChoices,
  );

  return conditions === undefined || kind === undefined
    ? undefined
    : {
        conditions,
        kind,
        relatedTaxId: readFormText(formData, `${relationPath}.relatedTaxId`),
      };
}
