import {
  AppliedTaxTreatmentType,
  type TaxAddress,
  TaxAttributeSubject,
  type TaxAttributeValue,
  TaxAttributeValueType,
  TaxBuyerKind,
  type TaxCalculation,
  TaxEffect,
  TaxLineType,
  TaxNotice,
  TaxSupplyKind,
  type TaxableOrder,
  UnknownTaxFactType,
} from '@pimiento/backend-tax-application';
import {
  type CalculateTaxesRequest,
  type CalculateTaxesResponse,
  TaxAttributeSubject as TaxAttributeSubjectMessage,
  TaxBuyerKind as TaxBuyerKindMessage,
  TaxEffect as TaxEffectMessage,
  TaxNotice as TaxNoticeMessage,
} from '@pimiento/backend-tax-grpc';

import { TaxRequirementGrpcFixtures } from '../../../../taxRequirements/adapter/grpc/fixtures/TaxRequirementGrpcFixtures.js';

export class TaxCalculationGrpcFixtures {
  public static get request(): CalculateTaxesRequest {
    return {
      buyer: {
        address: { countryCode: 'ES' },
        attributes: {
          age: {
            value: { $case: 'number', number: { decimals: 0, value: 30n } },
          },
        },
        kind: TaxBuyerKindMessage.TAX_BUYER_KIND_CONSUMER,
      },
      currencyCode: 'eur',
      currencyDecimals: 2,
      deliveries: [
        {
          charges: [
            {
              amount: { decimals: 2, value: 500n },
              amountIncludesTax: true,
              attributes: {},
              id: 'courier',
              taxClassId: 'shipping',
            },
          ],
          destination: { countryCode: 'ES', provinceCode: 'M' },
          id: 'delivery',
          origin: { countryCode: 'ES' },
        },
      ],
      items: [
        {
          amount: { decimals: 2, value: 10_000n },
          amountIncludesTax: false,
          attributes: { adapted: { value: { $case: 'flag', flag: true } } },
          id: 'car',
          quantity: { decimals: 0, value: 1n },
          supply: { $case: 'deliveryId', deliveryId: 'delivery' },
          taxClassId: 'vehicles',
        },
        {
          amount: { decimals: 2, value: 100n },
          amountIncludesTax: false,
          attributes: {},
          id: 'workshop',
          quantity: { decimals: 0, value: 1n },
          supply: {
            $case: 'onSite',
            onSite: { address: { countryCode: 'ES' } },
          },
        },
        {
          amount: { decimals: 2, value: 100n },
          amountIncludesTax: false,
          attributes: {},
          id: 'e-book',
          quantity: { decimals: 0, value: 1n },
          supply: { $case: 'remote', remote: {} },
        },
      ],
      requirementAnswers: [
        { lineIds: ['car'], met: true, taxRequirementId: 'recognition' },
      ],
      sellerAddress: { countryCode: 'ES' },
      storeId: '0a000000-0000-4000-8000-000000000001',
      taxableOn: '2026-12-26',
    };
  }

  public static get order(): TaxableOrder {
    return {
      buyer: {
        address: TaxCalculationGrpcFixtures.#spain,
        attributes: new Map<string, TaxAttributeValue>([
          [
            'age',
            {
              type: TaxAttributeValueType.number,
              value: { decimals: 0, value: 30n },
            },
          ],
        ]),
        kind: TaxBuyerKind.consumer,
      },
      currencyCode: 'eur',
      currencyDecimals: 2,
      deliveries: [
        {
          charges: [
            {
              amount: { decimals: 2, value: 500n },
              amountIncludesTax: true,
              attributes: new Map(),
              id: 'courier',
              taxClassId: 'shipping',
            },
          ],
          destination: {
            ...TaxCalculationGrpcFixtures.#spain,
            provinceCode: 'M',
          },
          id: 'delivery',
          origin: TaxCalculationGrpcFixtures.#spain,
        },
      ],
      items: [
        {
          amount: { decimals: 2, value: 10_000n },
          amountIncludesTax: false,
          attributes: new Map<string, TaxAttributeValue>([
            ['adapted', { type: TaxAttributeValueType.flag, value: true }],
          ]),
          id: 'car',
          quantity: { decimals: 0, value: 1n },
          supply: { deliveryId: 'delivery', type: TaxSupplyKind.delivery },
          taxClassId: 'vehicles',
        },
        {
          amount: { decimals: 2, value: 100n },
          amountIncludesTax: false,
          attributes: new Map(),
          id: 'workshop',
          quantity: { decimals: 0, value: 1n },
          supply: {
            address: TaxCalculationGrpcFixtures.#spain,
            type: TaxSupplyKind.onSite,
          },
          taxClassId: null,
        },
        {
          amount: { decimals: 2, value: 100n },
          amountIncludesTax: false,
          attributes: new Map(),
          id: 'e-book',
          quantity: { decimals: 0, value: 1n },
          supply: { type: TaxSupplyKind.remote },
          taxClassId: null,
        },
      ],
      requirementAnswers: [
        { isMet: true, lineIds: ['car'], taxRequirementId: 'recognition' },
      ],
      sellerAddress: TaxCalculationGrpcFixtures.#spain,
      taxableOn: '2026-12-26',
    };
  }

  public static get calculation(): TaxCalculation {
    return {
      lines: [
        {
          missingInputs: [],
          options: [
            {
              assumptions: [
                {
                  buyerKind: TaxBuyerKind.business,
                  type: UnknownTaxFactType.buyerKind,
                },
                {
                  isMet: true,
                  lineId: 'car',
                  taxRequirementId: 'recognition',
                  type: UnknownTaxFactType.requirement,
                },
              ],
              grossAmount: { decimals: 2, value: 10_400n },
              netAmount: { decimals: 2, value: 10_000n },
              notices: [TaxNotice.noExactNetAmount],
              taxes: [
                {
                  amount: { decimals: 2, value: 400n },
                  effect: TaxEffect.charge,
                  isIncluded: true,
                  taxableAmount: { decimals: 2, value: 10_000n },
                  taxId: 'iva',
                  taxName: 'IVA',
                  taxRuleId: 'adapted',
                  treatment: {
                    rate: { decimals: 2, value: 4n },
                    type: AppliedTaxTreatmentType.rate,
                  },
                },
              ],
              withheldAmount: { decimals: 2, value: 0n },
            },
          ],
          subject: { id: 'car', type: TaxLineType.item },
        },
        {
          missingInputs: [
            {
              key: 'weight',
              lineId: 'courier',
              subject: TaxAttributeSubject.line,
              type: UnknownTaxFactType.attribute,
            },
          ],
          options: [],
          subject: { id: 'courier', type: TaxLineType.shippingCharge },
        },
        {
          missingInputs: [],
          options: [],
          subject: { id: 'fee', type: TaxLineType.orderFee },
        },
      ],
      taxRequirements: [TaxRequirementGrpcFixtures.taxRequirement],
      totals: {
        grossAmount: { decimals: 2, value: 10_400n },
        netAmount: { decimals: 2, value: 10_000n },
        payableAmount: { decimals: 2, value: 10_400n },
        subtotals: [
          {
            amount: { decimals: 2, value: 400n },
            effect: TaxEffect.charge,
            taxableAmount: { decimals: 2, value: 10_000n },
            taxId: 'iva',
            taxName: 'IVA',
            treatment: {
              rate: { decimals: 2, value: 4n },
              type: AppliedTaxTreatmentType.rate,
            },
          },
        ],
        withheldAmount: { decimals: 2, value: 0n },
      },
    };
  }

  public static get response(): CalculateTaxesResponse {
    return {
      lines: [
        {
          missingInputs: [],
          options: [
            {
              assumptions: [
                {
                  assumption: {
                    $case: 'buyerKind',
                    buyerKind: TaxBuyerKindMessage.TAX_BUYER_KIND_BUSINESS,
                  },
                },
                {
                  assumption: {
                    $case: 'requirement',
                    requirement: {
                      lineId: 'car',
                      met: true,
                      taxRequirementId: 'recognition',
                    },
                  },
                },
              ],
              grossAmount: { decimals: 2, value: 10_400n },
              netAmount: { decimals: 2, value: 10_000n },
              notices: [TaxNoticeMessage.TAX_NOTICE_NO_EXACT_NET_AMOUNT],
              taxes: [
                {
                  amount: { decimals: 2, value: 400n },
                  effect: TaxEffectMessage.TAX_EFFECT_CHARGE,
                  included: true,
                  taxableAmount: { decimals: 2, value: 10_000n },
                  taxId: 'iva',
                  taxName: 'IVA',
                  taxRuleId: 'adapted',
                  treatment: {
                    $case: 'rate',
                    rate: { decimals: 2, value: 4n },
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
                $case: 'attribute',
                attribute: {
                  key: 'weight',
                  lineId: 'courier',
                  subject:
                    TaxAttributeSubjectMessage.TAX_ATTRIBUTE_SUBJECT_LINE,
                },
              },
            },
          ],
          options: [],
          subject: { $case: 'shippingChargeId', shippingChargeId: 'courier' },
        },
        {
          missingInputs: [],
          options: [],
          subject: { $case: 'orderFeeTaxId', orderFeeTaxId: 'fee' },
        },
      ],
      taxRequirements: [TaxRequirementGrpcFixtures.taxRequirementMessage],
      totals: {
        grossAmount: { decimals: 2, value: 10_400n },
        netAmount: { decimals: 2, value: 10_000n },
        payableAmount: { decimals: 2, value: 10_400n },
        subtotals: [
          {
            amount: { decimals: 2, value: 400n },
            effect: TaxEffectMessage.TAX_EFFECT_CHARGE,
            taxableAmount: { decimals: 2, value: 10_000n },
            taxId: 'iva',
            taxName: 'IVA',
            treatment: { $case: 'rate', rate: { decimals: 2, value: 4n } },
          },
        ],
        withheldAmount: { decimals: 2, value: 0n },
      },
    };
  }

  static get #spain(): TaxAddress {
    return {
      city: null,
      countryCode: 'ES',
      postalCode: null,
      provinceCode: null,
    };
  }
}
