import { beforeAll, describe, expect, it } from 'vitest';

import {
  type Decimal,
  TaxAttributeSubject,
  TaxAttributeTestType,
  TaxBuyerKind,
  type TaxCondition,
  TaxConditionType,
  TaxPlace,
  TaxPlaceLevel,
  TaxSupplyKind,
} from '@pimiento/backend-tax-application';
import {
  TaxAttributeSubject as TaxAttributeSubjectMessage,
  TaxBuyerKind as TaxBuyerKindMessage,
  TaxCondition as TaxConditionMessage,
} from '@pimiento/backend-tax-grpc';

import { TaxMessageInvalidError } from '../../../../messages/adapter/grpc/models/TaxMessageInvalidError.js';
import { buildTaxConditionMessage } from './buildTaxConditionMessage.js';
import { readTaxCondition } from './readTaxCondition.js';

const DECIMAL_FIXTURE: Decimal = { decimals: 2, value: 150n };

describe.each<[string, TaxCondition]>([
  [
    'a flag of the line',
    {
      key: 'reused',
      subject: TaxAttributeSubject.line,
      test: { flag: true, type: TaxAttributeTestType.flag },
      type: TaxConditionType.attribute,
    },
  ],
  [
    'a number of the buyer',
    {
      key: 'age',
      subject: TaxAttributeSubject.buyer,
      test: {
        range: { from: DECIMAL_FIXTURE, to: null },
        type: TaxAttributeTestType.number,
      },
      type: TaxConditionType.attribute,
    },
  ],
  [
    'the presence of an attribute',
    {
      key: 'cost',
      subject: TaxAttributeSubject.line,
      test: { isPresent: false, type: TaxAttributeTestType.presence },
      type: TaxConditionType.attribute,
    },
  ],
  [
    'a text',
    {
      key: 'scheme',
      subject: TaxAttributeSubject.buyer,
      test: {
        isNegated: true,
        type: TaxAttributeTestType.text,
        values: ['a', 'b'],
      },
      type: TaxConditionType.attribute,
    },
  ],
  [
    'the kind of the buyer',
    { buyerKind: TaxBuyerKind.business, type: TaxConditionType.buyerKind },
  ],
  [
    'the amount of the order',
    {
      currencyCode: 'eur',
      range: { from: null, to: DECIMAL_FIXTURE },
      type: TaxConditionType.orderAmount,
    },
  ],
  [
    'a place',
    {
      isNegated: true,
      place: TaxPlace.seller,
      taxZoneIds: ['zone'],
      type: TaxConditionType.place,
    },
  ],
  [
    'the same place',
    {
      firstPlace: TaxPlace.origin,
      isNegated: false,
      level: TaxPlaceLevel.province,
      secondPlace: TaxPlace.destination,
      type: TaxConditionType.samePlace,
    },
  ],
  [
    'kinds of supply',
    {
      supplyKinds: [
        TaxSupplyKind.delivery,
        TaxSupplyKind.onSite,
        TaxSupplyKind.remote,
      ],
      type: TaxConditionType.supplyKind,
    },
  ],
])(
  'having a condition about %s',
  (_: string, conditionFixture: TaxCondition) => {
    describe('when sent and read', () => {
      let result: unknown;

      beforeAll(() => {
        result = readTaxCondition(
          TaxConditionMessage.decode(
            TaxConditionMessage.encode(
              buildTaxConditionMessage(conditionFixture),
            ).finish(),
          ),
        );
      });

      it('should be the same condition', () => {
        expect(result).toStrictEqual(conditionFixture);
      });
    });
  },
);

describe(readTaxCondition, () => {
  describe.each<[string, TaxConditionMessage]>([
    ['no condition', {}],
    [
      'an attribute without a test',
      {
        condition: {
          $case: 'attribute',
          attribute: {
            key: 'key',
            subject: TaxAttributeSubjectMessage.TAX_ATTRIBUTE_SUBJECT_LINE,
          },
        },
      },
    ],
    [
      'an unspecified kind of buyer',
      {
        condition: {
          $case: 'buyerKind',
          buyerKind: { kind: TaxBuyerKindMessage.TAX_BUYER_KIND_UNSPECIFIED },
        },
      },
    ],
  ])('having %s', (_: string, messageFixture: TaxConditionMessage) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          readTaxCondition(messageFixture);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      it('should throw a TaxMessageInvalidError', () => {
        expect(TaxMessageInvalidError.is(thrown)).toBe(true);
      });
    });
  });
});
