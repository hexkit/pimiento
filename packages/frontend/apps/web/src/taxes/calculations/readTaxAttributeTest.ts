import {
  type TaxAttributeTestCreation,
  type TaxNumberRangeCreation,
} from '@pimiento/backend-http';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { taxAttributeTestTypeChoices } from '../data/taxAttributeTestTypeChoices.ts';
import { readTaxChoice } from './readTaxChoice.ts';
import { readTaxFlag } from './readTaxFlag.ts';
import { readTaxNumberRange } from './readTaxNumberRange.ts';

export function readTaxAttributeTest(
  formData: FormData,
  testPath: string,
): TaxAttributeTestCreation | undefined {
  const type: TaxAttributeTestCreation['type'] | undefined = readTaxChoice(
    formData,
    `${testPath}.type`,
    taxAttributeTestTypeChoices,
  );

  switch (type) {
    case 'flag':
      return { flag: readTaxFlag(formData, `${testPath}.flag`), type };
    case 'number': {
      const range: TaxNumberRangeCreation | undefined = readTaxNumberRange(
        formData,
        testPath,
      );

      return range === undefined ? undefined : { range, type };
    }
    case 'presence':
      return {
        isPresent: readTaxFlag(formData, `${testPath}.isPresent`),
        type,
      };
    case 'text': {
      const [firstValue, ...otherValues]: string[] = readFormTexts(
        formData,
        `${testPath}.values`,
      );

      return firstValue === undefined
        ? undefined
        : {
            isNegated: readTaxFlag(formData, `${testPath}.isNegated`),
            type,
            values: [firstValue, ...otherValues],
          };
    }
    case undefined:
      return undefined;
  }
}
