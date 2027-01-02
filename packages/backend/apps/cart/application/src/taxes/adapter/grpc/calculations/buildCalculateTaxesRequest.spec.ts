import { beforeAll, describe, expect, it } from 'vitest';

import { TaxBuyerKind } from '@pimiento/backend-tax-grpc';

import { TaxableOrderFixtures } from '../../../application/fixtures/TaxableOrderFixtures.js';
import { buildCalculateTaxesRequest } from './buildCalculateTaxesRequest.js';

describe(buildCalculateTaxesRequest, () => {
  describe('having an order with one shipping method', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCalculateTaxesRequest(TaxableOrderFixtures.any, []);
      });

      it('should return the order of a consumer', () => {
        expect(result).toStrictEqual({
          buyer: {
            address: {
              city: 'Madrid',
              countryCode: 'ES',
              postalCode: '28013',
              provinceCode: 'M',
            },
            attributes: {},
            kind: TaxBuyerKind.TAX_BUYER_KIND_CONSUMER,
          },
          currencyCode: 'eur',
          currencyDecimals: 2,
          deliveries: [
            {
              charges: [
                {
                  amount: { decimals: 2, value: 495n },
                  amountIncludesTax: true,
                  attributes: {},
                  id: 'shippingMethod',
                  taxClassId: undefined,
                },
              ],
              destination: {
                city: 'Santa Cruz de Tenerife',
                countryCode: 'ES',
                postalCode: undefined,
                provinceCode: 'TF',
              },
              id: 'shippingMethod',
              origin: {
                city: undefined,
                countryCode: 'ES',
                postalCode: '28901',
                provinceCode: 'M',
              },
            },
          ],
          items: [
            {
              amount: { decimals: 2, value: 2100n },
              amountIncludesTax: true,
              attributes: {},
              id: 'item',
              quantity: { decimals: 0, value: 2n },
              supply: { $case: 'deliveryId', deliveryId: 'shippingMethod' },
              taxClassId: 'taxClass',
            },
          ],
          requirementAnswers: [],
          sellerAddress: undefined,
          storeId: 'store',
          taxableOn: '2027-01-02',
        });
      });
    });
  });

  describe('having a shipping method with an unknown origin', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCalculateTaxesRequest(
          TaxableOrderFixtures.withUnknownOrigin,
          [],
        );
      });

      it('should send no origin, and the destination as it is', () => {
        expect(result).toMatchObject({
          deliveries: [
            {
              destination: { countryCode: 'ES', provinceCode: 'TF' },
              origin: {},
            },
          ],
        });
        expect(result).not.toHaveProperty('deliveries.0.origin.countryCode');
      });
    });
  });

  describe('having two shipping methods, prices without taxes, and an unmet tax requirement', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCalculateTaxesRequest(
          TaxableOrderFixtures.withTwoShippingMethods,
          ['requirement'],
        );
      });

      it('should send each item with its own origin', () => {
        expect(result).toMatchObject({
          deliveries: [
            { id: 'shippingMethod', origin: { countryCode: 'ES' } },
            { id: 'otherShippingMethod', origin: { countryCode: 'DE' } },
          ],
          items: [
            { supply: { deliveryId: 'shippingMethod' } },
            {
              supply: { deliveryId: 'otherShippingMethod' },
              taxClassId: undefined,
            },
          ],
        });
      });

      it('should say that no amount includes taxes', () => {
        expect(result).toMatchObject({
          deliveries: [
            { charges: [{ amountIncludesTax: false }] },
            { charges: [{ amountIncludesTax: false }] },
          ],
          items: [{ amountIncludesTax: false }, { amountIncludesTax: false }],
        });
      });

      it('should answer that the tax requirement is not met', () => {
        expect(result).toMatchObject({
          requirementAnswers: [
            { lineIds: [], met: false, taxRequirementId: 'requirement' },
          ],
        });
      });
    });
  });
});
