import {
  type TaxAttributeConditionCreation,
  type TaxAttributeSubject,
  type TaxAttributeTestCreation,
  type TaxBuyerKind,
  type TaxBuyerKindCondition,
  type TaxConditionCreation,
  type TaxNumberRangeCreation,
  type TaxOrderAmountConditionCreation,
  type TaxPlace,
  type TaxPlaceConditionCreation,
  type TaxPlaceLevel,
  type TaxSamePlaceCondition,
  type TaxSupplyKind,
  type TaxSupplyKindConditionCreation,
} from '@pimiento/backend-http';

import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { taxAttributeSubjectChoices } from '../data/taxAttributeSubjectChoices.ts';
import { taxBuyerKindChoices } from '../data/taxBuyerKindChoices.ts';
import { taxConditionTypeChoices } from '../data/taxConditionTypeChoices.ts';
import { taxPlaceChoices } from '../data/taxPlaceChoices.ts';
import { taxPlaceLevelChoices } from '../data/taxPlaceLevelChoices.ts';
import { taxSupplyKindChoices } from '../data/taxSupplyKindChoices.ts';
import { type ExplainedChoice } from '../models/ExplainedChoice.ts';
import { readTaxAttributeTest } from './readTaxAttributeTest.ts';
import { readTaxChoice } from './readTaxChoice.ts';
import { readTaxFlag } from './readTaxFlag.ts';
import { readTaxNumberRange } from './readTaxNumberRange.ts';

type TaxConditionReader = (
  formData: FormData,
  path: string,
) => TaxConditionCreation | undefined;

function readAttributeCondition(
  formData: FormData,
  path: string,
): TaxAttributeConditionCreation | undefined {
  const subject: TaxAttributeSubject | undefined = readTaxChoice(
    formData,
    `${path}.subject`,
    taxAttributeSubjectChoices,
  );
  const test: TaxAttributeTestCreation | undefined = readTaxAttributeTest(
    formData,
    `${path}.test`,
  );

  return subject === undefined || test === undefined
    ? undefined
    : {
        key: readFormText(formData, `${path}.key`).trim(),
        subject,
        test,
        type: 'attribute',
      };
}

function readBuyerKindCondition(
  formData: FormData,
  path: string,
): TaxBuyerKindCondition | undefined {
  const buyerKind: TaxBuyerKind | undefined = readTaxChoice(
    formData,
    `${path}.buyerKind`,
    taxBuyerKindChoices,
  );

  return buyerKind === undefined
    ? undefined
    : { buyerKind, type: 'buyer-kind' };
}

function readOrderAmountCondition(
  formData: FormData,
  path: string,
): TaxOrderAmountConditionCreation | undefined {
  const range: TaxNumberRangeCreation | undefined = readTaxNumberRange(
    formData,
    path,
  );

  return range === undefined
    ? undefined
    : {
        currencyCode: readFormText(formData, `${path}.currencyCode`),
        range,
        type: 'order-amount',
      };
}

function readPlaceCondition(
  formData: FormData,
  path: string,
): TaxPlaceConditionCreation | undefined {
  const place: TaxPlace | undefined = readTaxChoice(
    formData,
    `${path}.place`,
    taxPlaceChoices,
  );
  const [firstTaxZoneId, ...otherTaxZoneIds]: string[] = readFormTexts(
    formData,
    `${path}.taxZoneIds`,
  );

  return place === undefined || firstTaxZoneId === undefined
    ? undefined
    : {
        isNegated: readTaxFlag(formData, `${path}.isNegated`),
        place,
        taxZoneIds: [firstTaxZoneId, ...otherTaxZoneIds],
        type: 'place',
      };
}

function readSamePlaceCondition(
  formData: FormData,
  path: string,
): TaxSamePlaceCondition | undefined {
  const firstPlace: TaxPlace | undefined = readTaxChoice(
    formData,
    `${path}.firstPlace`,
    taxPlaceChoices,
  );
  const level: TaxPlaceLevel | undefined = readTaxChoice(
    formData,
    `${path}.level`,
    taxPlaceLevelChoices,
  );
  const secondPlace: TaxPlace | undefined = readTaxChoice(
    formData,
    `${path}.secondPlace`,
    taxPlaceChoices,
  );

  return firstPlace === undefined ||
    level === undefined ||
    secondPlace === undefined
    ? undefined
    : {
        firstPlace,
        isNegated: readTaxFlag(formData, `${path}.isNegated`),
        level,
        secondPlace,
        type: 'same-place',
      };
}

function readSupplyKindCondition(
  formData: FormData,
  path: string,
): TaxSupplyKindConditionCreation | undefined {
  const values: string[] = readFormTexts(formData, `${path}.supplyKinds`);
  const [firstSupplyKind, ...otherSupplyKinds]: TaxSupplyKind[] =
    taxSupplyKindChoices
      .map(({ value }: ExplainedChoice<TaxSupplyKind>): TaxSupplyKind => value)
      .filter((supplyKind: TaxSupplyKind): boolean =>
        values.includes(supplyKind),
      );

  return firstSupplyKind === undefined
    ? undefined
    : {
        supplyKinds: [firstSupplyKind, ...otherSupplyKinds],
        type: 'supply-kind',
      };
}

const READER_BY_TYPE: Readonly<
  Record<TaxConditionCreation['type'], TaxConditionReader>
> = {
  attribute: readAttributeCondition,
  'buyer-kind': readBuyerKindCondition,
  'order-amount': readOrderAmountCondition,
  place: readPlaceCondition,
  'same-place': readSamePlaceCondition,
  'supply-kind': readSupplyKindCondition,
};

export function readTaxCondition(
  formData: FormData,
  conditionPath: string,
): TaxConditionCreation | undefined {
  const type: TaxConditionCreation['type'] | undefined = readTaxChoice(
    formData,
    `${conditionPath}.type`,
    taxConditionTypeChoices,
  );

  return type === undefined
    ? undefined
    : READER_BY_TYPE[type](formData, conditionPath);
}
