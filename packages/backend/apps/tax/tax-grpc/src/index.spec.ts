import { beforeAll, describe, expect, it } from 'vitest';

import {
  CalculateTaxesRequest,
  CalculateTaxesResponse,
  TaxAddressField,
  TaxAttributeSubject,
  TaxBuyerKind,
  TaxCalculationServiceClient,
  TaxClassServiceClient,
  TaxEffect,
  taxErrorDomain,
  TaxErrorReason,
  TaxNotice,
  TaxPlace,
  TaxRequirementServiceClient,
  TaxRuleServiceClient,
  TaxServiceClient,
  TaxZoneServiceClient,
  UntaxedCategory,
} from './index.js';

const ENTITY_METHOD_NAMES: string[] = [
  'CreateMany',
  'DeleteMany',
  'FindMany',
  'FindOne',
  'Update',
];

describe('the tax services', () => {
  describe.each<
    [string, { service: object; serviceName: string }, string, string[]]
  >([
    [
      'TaxCalculationServiceClient',
      TaxCalculationServiceClient,
      'tax.tax.v1.TaxCalculationService',
      ['Calculate'],
    ],
    [
      'TaxClassServiceClient',
      TaxClassServiceClient,
      'tax.tax.v1.TaxClassService',
      ENTITY_METHOD_NAMES,
    ],
    [
      'TaxRequirementServiceClient',
      TaxRequirementServiceClient,
      'tax.tax.v1.TaxRequirementService',
      ENTITY_METHOD_NAMES,
    ],
    [
      'TaxRuleServiceClient',
      TaxRuleServiceClient,
      'tax.tax.v1.TaxRuleService',
      ENTITY_METHOD_NAMES,
    ],
    [
      'TaxServiceClient',
      TaxServiceClient,
      'tax.tax.v1.TaxService',
      ENTITY_METHOD_NAMES,
    ],
    [
      'TaxZoneServiceClient',
      TaxZoneServiceClient,
      'tax.tax.v1.TaxZoneService',
      ENTITY_METHOD_NAMES,
    ],
  ])(
    'having %s',
    (
      _: string,
      clientFixture: { service: object; serviceName: string },
      expectedServiceName: string,
      expectedMethodNames: string[],
    ) => {
      describe('when read', () => {
        it('should name its service', () => {
          expect(clientFixture.serviceName).toBe(expectedServiceName);
        });

        it('should expose the paths of its methods', () => {
          expect(
            Object.values(clientFixture.service)
              .map((method: { path: string }): string => method.path)
              .sort(),
          ).toStrictEqual(
            expectedMethodNames.map(
              (methodName: string): string =>
                `/${expectedServiceName}/${methodName}`,
            ),
          );
        });
      });
    },
  );
});

describe('the tax error domain', () => {
  describe('when read', () => {
    it('should be the protobuf package', () => {
      expect(taxErrorDomain).toBe('tax.tax.v1');
    });
  });
});

describe('the tax error reasons', () => {
  describe('when read', () => {
    it('should be their own names', () => {
      for (const [name, reason] of Object.entries(TaxErrorReason)) {
        expect(reason).toBe(name);
      }
    });
  });
});

describe('the request of a calculation', () => {
  describe('having every kind of supply and attribute', () => {
    describe('when encoded and decoded', () => {
      let requestFixture: CalculateTaxesRequest;
      let result: unknown;

      beforeAll(() => {
        requestFixture = {
          buyer: {
            address: { countryCode: 'ES', provinceCode: 'M' },
            attributes: {
              employees: {
                value: { $case: 'number', number: { decimals: 0, value: 12n } },
              },
              resident: { value: { $case: 'flag', flag: false } },
              scheme: { value: { $case: 'text', text: 'recargo' } },
            },
            kind: TaxBuyerKind.TAX_BUYER_KIND_BUSINESS,
          },
          currencyCode: 'eur',
          currencyDecimals: 2,
          deliveries: [
            {
              charges: [
                {
                  amount: { decimals: 2, value: 5000n },
                  amountIncludesTax: false,
                  attributes: {},
                  id: 'courier',
                  taxClassId: 'shipping',
                },
              ],
              destination: { city: 'Madrid', postalCode: '28013' },
              id: 'delivery',
              origin: { countryCode: 'ES' },
            },
          ],
          items: [
            {
              amount: { decimals: 2, value: 2_000_000n },
              amountIncludesTax: false,
              attributes: {},
              id: 'car',
              quantity: { decimals: 0, value: 1n },
              supply: { $case: 'deliveryId', deliveryId: 'delivery' },
              taxClassId: 'vehicles',
            },
            {
              amount: { decimals: 2, value: 1040n },
              amountIncludesTax: true,
              attributes: {},
              id: 'ebook',
              quantity: { decimals: 0, value: 1n },
              supply: { $case: 'remote', remote: {} },
              taxClassId: 'books',
            },
            {
              amount: { decimals: 2, value: 10_000n },
              amountIncludesTax: false,
              attributes: {},
              id: 'workshop',
              quantity: { decimals: 1, value: 15n },
              supply: {
                $case: 'onSite',
                onSite: { address: { countryCode: 'ES' } },
              },
              taxClassId: 'courses',
            },
          ],
          requirementAnswers: [
            { lineIds: ['car'], met: false, taxRequirementId: 'recognition' },
          ],
          sellerAddress: { countryCode: 'ES' },
          storeId: 'store',
          taxableOn: '2026-12-26',
        };

        result = CalculateTaxesRequest.decode(
          CalculateTaxesRequest.encode(requestFixture).finish(),
        );
      });

      it('should return an equal request', () => {
        expect(result).toStrictEqual(
          CalculateTaxesRequest.fromPartial(requestFixture),
        );
      });
    });
  });
});

describe('the response of a calculation', () => {
  describe('having every kind of subject, assumption, treatment, and missing input', () => {
    describe('when encoded and decoded', () => {
      let responseFixture: CalculateTaxesResponse;
      let result: unknown;

      beforeAll(() => {
        responseFixture = {
          lines: [
            {
              missingInputs: [],
              options: [
                {
                  assumptions: [
                    {
                      assumption: {
                        $case: 'requirement',
                        requirement: {
                          lineId: 'car',
                          met: false,
                          taxRequirementId: 'recognition',
                        },
                      },
                    },
                    {
                      assumption: {
                        $case: 'buyerKind',
                        buyerKind: TaxBuyerKind.TAX_BUYER_KIND_CONSUMER,
                      },
                    },
                  ],
                  grossAmount: { decimals: 2, value: 12_100n },
                  netAmount: { decimals: 2, value: 10_000n },
                  notices: [TaxNotice.TAX_NOTICE_NO_EXACT_NET_AMOUNT],
                  taxes: [
                    {
                      amount: { decimals: 2, value: 2100n },
                      effect: TaxEffect.TAX_EFFECT_CHARGE,
                      included: false,
                      taxableAmount: { decimals: 2, value: 10_000n },
                      taxId: 'iva',
                      taxName: 'IVA',
                      taxRuleId: 'general',
                      treatment: {
                        $case: 'rate',
                        rate: { decimals: 2, value: 21n },
                      },
                    },
                    {
                      amount: { decimals: 2, value: 0n },
                      effect: TaxEffect.TAX_EFFECT_REPORT,
                      included: false,
                      taxableAmount: { decimals: 2, value: 10_000n },
                      taxId: 'vat',
                      taxName: 'VAT',
                      taxRuleId: 'intra-community',
                      treatment: {
                        $case: 'untaxed',
                        untaxed: {
                          category:
                            UntaxedCategory.UNTAXED_CATEGORY_INTRA_COMMUNITY,
                          reasonCode: 'VATEX-EU-IC',
                        },
                      },
                    },
                  ],
                  withheldAmount: { decimals: 2, value: 0n },
                },
              ],
              subject: { $case: 'itemId', itemId: 'car' },
            },
            {
              missingInputs: [
                {
                  input: {
                    $case: 'addressField',
                    addressField: {
                      field: TaxAddressField.TAX_ADDRESS_FIELD_PROVINCE_CODE,
                      place: TaxPlace.TAX_PLACE_DESTINATION,
                    },
                  },
                },
                {
                  input: {
                    $case: 'attribute',
                    attribute: {
                      key: 'litres',
                      lineId: 'car',
                      subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
                    },
                  },
                },
                {
                  input: {
                    $case: 'requirement',
                    requirement: { taxRequirementId: 'recognition' },
                  },
                },
              ],
              options: [],
              subject: {
                $case: 'shippingChargeId',
                shippingChargeId: 'courier',
              },
            },
            {
              missingInputs: [],
              options: [],
              subject: { $case: 'orderFeeTaxId', orderFeeTaxId: 'fee' },
            },
          ],
          taxRequirements: [],
          totals: {
            grossAmount: { decimals: 2, value: 12_100n },
            netAmount: { decimals: 2, value: 10_000n },
            payableAmount: { decimals: 2, value: 12_100n },
            subtotals: [
              {
                amount: { decimals: 2, value: 2100n },
                effect: TaxEffect.TAX_EFFECT_CHARGE,
                taxableAmount: { decimals: 2, value: 10_000n },
                taxId: 'iva',
                taxName: 'IVA',
                treatment: {
                  $case: 'rate',
                  rate: { decimals: 2, value: 21n },
                },
              },
            ],
            withheldAmount: { decimals: 2, value: 0n },
          },
        };

        result = CalculateTaxesResponse.decode(
          CalculateTaxesResponse.encode(responseFixture).finish(),
        );
      });

      it('should return an equal response', () => {
        expect(result).toStrictEqual(
          CalculateTaxesResponse.fromPartial(responseFixture),
        );
      });
    });
  });
});
