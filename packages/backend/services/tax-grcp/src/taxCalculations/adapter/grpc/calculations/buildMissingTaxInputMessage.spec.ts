import { beforeAll, describe, expect, it } from 'vitest';

import {
  type MissingTaxInput,
  TaxAddressField,
  TaxAttributeSubject,
  TaxPlace,
  UnknownTaxFactType,
} from '@pimiento/backend-tax-application';
import {
  TaxAddressField as TaxAddressFieldMessage,
  TaxAttributeSubject as TaxAttributeSubjectMessage,
  TaxPlace as TaxPlaceMessage,
} from '@pimiento/backend-tax-grpc';

import { buildMissingTaxInputMessage } from './buildMissingTaxInputMessage.js';

describe(buildMissingTaxInputMessage, () => {
  describe.each<[string, MissingTaxInput, unknown]>([
    [
      'an address field',
      {
        field: TaxAddressField.provinceCode,
        place: TaxPlace.destination,
        type: UnknownTaxFactType.addressField,
      },
      {
        input: {
          $case: 'addressField',
          addressField: {
            field: TaxAddressFieldMessage.TAX_ADDRESS_FIELD_PROVINCE_CODE,
            place: TaxPlaceMessage.TAX_PLACE_DESTINATION,
          },
        },
      },
    ],
    [
      'an attribute of a line',
      {
        key: 'cost',
        lineId: 'car',
        subject: TaxAttributeSubject.line,
        type: UnknownTaxFactType.attribute,
      },
      {
        input: {
          $case: 'attribute',
          attribute: {
            key: 'cost',
            lineId: 'car',
            subject: TaxAttributeSubjectMessage.TAX_ATTRIBUTE_SUBJECT_LINE,
          },
        },
      },
    ],
    [
      'an attribute of the buyer',
      {
        key: 'age',
        lineId: null,
        subject: TaxAttributeSubject.buyer,
        type: UnknownTaxFactType.attribute,
      },
      {
        input: {
          $case: 'attribute',
          attribute: {
            key: 'age',
            lineId: undefined,
            subject: TaxAttributeSubjectMessage.TAX_ATTRIBUTE_SUBJECT_BUYER,
          },
        },
      },
    ],
    [
      'the kind of the buyer',
      { type: UnknownTaxFactType.buyerKind },
      { input: { $case: 'buyerKind', buyerKind: {} } },
    ],
    [
      'a requirement of a line',
      {
        lineId: 'car',
        taxRequirementId: 'recognition',
        type: UnknownTaxFactType.requirement,
      },
      {
        input: {
          $case: 'requirement',
          requirement: { lineId: 'car', taxRequirementId: 'recognition' },
        },
      },
    ],
    [
      'a requirement of the order',
      {
        lineId: null,
        taxRequirementId: 'vat',
        type: UnknownTaxFactType.requirement,
      },
      {
        input: {
          $case: 'requirement',
          requirement: { lineId: undefined, taxRequirementId: 'vat' },
        },
      },
    ],
  ])(
    'having %s',
    (_: string, missingInputFixture: MissingTaxInput, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildMissingTaxInputMessage(missingInputFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
