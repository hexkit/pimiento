import { beforeAll, describe, expect, it } from 'vitest';

import {
  type CalculateTaxesRequest,
  TaxBuyerKind as TaxBuyerKindMessage,
  type TaxableItem as TaxableItemMessage,
} from '@pimiento/backend-tax-grpc';

import { TaxMessageInvalidError } from '../../../../messages/adapter/grpc/models/TaxMessageInvalidError.js';
import { TaxCalculationGrpcFixtures } from '../fixtures/TaxCalculationGrpcFixtures.js';
import { readTaxableOrder } from './readTaxableOrder.js';

describe(readTaxableOrder, () => {
  describe.each<[string, CalculateTaxesRequest, unknown]>([
    [
      'a whole order',
      TaxCalculationGrpcFixtures.request,
      TaxCalculationGrpcFixtures.order,
    ],
    [
      'no buyer',
      { ...TaxCalculationGrpcFixtures.request, buyer: undefined },
      {
        ...TaxCalculationGrpcFixtures.order,
        buyer: {
          address: {
            city: null,
            countryCode: null,
            postalCode: null,
            provinceCode: null,
          },
          attributes: new Map(),
          kind: null,
        },
      },
    ],
  ])(
    'having %s',
    (_: string, messageFixture: CalculateTaxesRequest, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxableOrder(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );

  describe.each<[string, CalculateTaxesRequest]>([
    [
      'an item without a supply',
      {
        ...TaxCalculationGrpcFixtures.request,
        items: TaxCalculationGrpcFixtures.request.items.map(
          (item: TaxableItemMessage): TaxableItemMessage => ({
            ...item,
            supply: undefined,
          }),
        ),
      },
    ],
    [
      'an item without an amount',
      {
        ...TaxCalculationGrpcFixtures.request,
        items: TaxCalculationGrpcFixtures.request.items.map(
          (item: TaxableItemMessage): TaxableItemMessage => ({
            ...item,
            amount: undefined,
          }),
        ),
      },
    ],
    [
      'an item without a quantity',
      {
        ...TaxCalculationGrpcFixtures.request,
        items: TaxCalculationGrpcFixtures.request.items.map(
          (item: TaxableItemMessage): TaxableItemMessage => ({
            ...item,
            quantity: undefined,
          }),
        ),
      },
    ],
    [
      'an attribute without a value',
      {
        ...TaxCalculationGrpcFixtures.request,
        items: TaxCalculationGrpcFixtures.request.items.map(
          (item: TaxableItemMessage): TaxableItemMessage => ({
            ...item,
            attributes: { key: {} },
          }),
        ),
      },
    ],
    [
      'a kind of buyer it does not know',
      {
        ...TaxCalculationGrpcFixtures.request,
        buyer: { attributes: {}, kind: TaxBuyerKindMessage.UNRECOGNIZED },
      },
    ],
    [
      'a shipping charge without an amount',
      {
        ...TaxCalculationGrpcFixtures.request,
        deliveries: [
          {
            charges: [
              { amountIncludesTax: false, attributes: {}, id: 'courier' },
            ],
            id: 'delivery',
          },
        ],
      },
    ],
  ])('having %s', (_: string, messageFixture: CalculateTaxesRequest) => {
    describe('when called', () => {
      let thrown: unknown;

      beforeAll(() => {
        try {
          readTaxableOrder(messageFixture);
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
