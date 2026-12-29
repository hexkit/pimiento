import {
  type TaxRequirementActor,
  type TaxRequirementStepCreation,
} from '@pimiento/backend-http';

import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { taxRequirementActorChoices } from '../data/taxRequirementActorChoices.ts';
import { readTaxChoice } from './readTaxChoice.ts';

export function readTaxRequirementStep(
  formData: FormData,
  stepPath: string,
): TaxRequirementStepCreation | undefined {
  const actor: TaxRequirementActor | undefined = readTaxChoice(
    formData,
    `${stepPath}.actor`,
    taxRequirementActorChoices,
  );

  return actor === undefined
    ? undefined
    : {
        actor,
        instructions: readNullableFormText(
          formData,
          `${stepPath}.instructions`,
        ),
        name: readFormText(formData, `${stepPath}.name`).trim(),
      };
}
