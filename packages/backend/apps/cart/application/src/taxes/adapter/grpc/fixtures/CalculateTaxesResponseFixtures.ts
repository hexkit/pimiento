import {
  type AppliedTax,
  type CalculateTaxesResponse,
  type MissingTaxInput,
  TaxAddressField,
  type TaxedLine,
  TaxEffect,
  type TaxOption,
  type TaxPlace,
  type TaxRequirement,
  TaxRequirementScope,
  UntaxedCategory,
} from '@pimiento/backend-tax-grpc';

export class CalculateTaxesResponseFixtures {
  /** An item at 21%, an exempt shipping method, and a fee of the whole order. */
  public static get any(): CalculateTaxesResponse {
    return {
      lines: [
        {
          missingInputs: [],
          options: [
            CalculateTaxesResponseFixtures.buildOption([
              CalculateTaxesResponseFixtures.anyAppliedTax,
            ]),
          ],
          subject: { $case: 'itemId', itemId: 'item' },
        },
        {
          missingInputs: [],
          options: [
            CalculateTaxesResponseFixtures.buildOption([
              {
                ...CalculateTaxesResponseFixtures.anyAppliedTax,
                amount: { decimals: 2, value: 0n },
                treatment: {
                  $case: 'untaxed',
                  untaxed: {
                    category: UntaxedCategory.UNTAXED_CATEGORY_EXEMPT,
                    reason: undefined,
                    reasonCode: 'VATEX-EU-132',
                  },
                },
              },
            ]),
          ],
          subject: {
            $case: 'shippingChargeId',
            shippingChargeId: 'shippingMethod',
          },
        },
        {
          missingInputs: [],
          options: [
            CalculateTaxesResponseFixtures.buildOption([
              {
                ...CalculateTaxesResponseFixtures.anyAppliedTax,
                effect: TaxEffect.TAX_EFFECT_WITHHOLD,
                included: false,
                taxId: 'fee',
                taxName: 'Fee',
                treatment: undefined,
              },
            ]),
          ],
          subject: { $case: 'orderFeeTaxId', orderFeeTaxId: 'fee' },
        },
      ],
      taxRequirements: [],
      totals: {
        grossAmount: { decimals: 2, value: 2959n },
        netAmount: { decimals: 2, value: 2231n },
        payableAmount: { decimals: 2, value: 2595n },
        subtotals: [],
        withheldAmount: { decimals: 2, value: 364n },
      },
    };
  }

  public static get anyAppliedTax(): AppliedTax {
    return {
      amount: { decimals: 2, value: 364n },
      effect: TaxEffect.TAX_EFFECT_CHARGE,
      included: true,
      taxableAmount: { decimals: 2, value: 1736n },
      taxId: 'tax',
      taxName: 'IVA',
      taxRuleId: 'taxRule',
      treatment: { $case: 'rate', rate: { decimals: 2, value: 21n } },
    };
  }

  public static buildOption(taxes: AppliedTax[]): TaxOption {
    return {
      assumptions: [],
      grossAmount: undefined,
      netAmount: undefined,
      notices: [],
      taxes,
      withheldAmount: undefined,
    };
  }

  public static buildMissingAddressField(place: TaxPlace): MissingTaxInput {
    return {
      input: {
        $case: 'addressField',
        addressField: {
          field: TaxAddressField.TAX_ADDRESS_FIELD_POSTAL_CODE,
          place,
        },
      },
    };
  }

  /** The first line is settled, and the second one lacks the inputs. */
  public static withMissingInputs(
    missingInputs: MissingTaxInput[],
  ): CalculateTaxesResponse {
    const [line]: TaxedLine[] = CalculateTaxesResponseFixtures.any.lines;

    return {
      lines: [
        line as TaxedLine,
        {
          missingInputs,
          options: [],
          subject: { $case: 'itemId', itemId: 'otherItem' },
        },
      ],
      taxRequirements: [],
      totals: undefined,
    };
  }

  /** A line has an option for each answer to the tax requirements. */
  public static withTaxRequirements(
    ...taxRequirementIds: string[]
  ): CalculateTaxesResponse {
    return {
      lines: [
        {
          missingInputs: [],
          options: [
            CalculateTaxesResponseFixtures.buildOption([]),
            CalculateTaxesResponseFixtures.buildOption([
              CalculateTaxesResponseFixtures.anyAppliedTax,
            ]),
          ],
          subject: { $case: 'itemId', itemId: 'item' },
        },
      ],
      taxRequirements: taxRequirementIds.map((id: string): TaxRequirement => ({
        createdAt: new Date('2026-12-01T00:00:00.000Z'),
        id,
        name: 'Large family',
        scope: TaxRequirementScope.TAX_REQUIREMENT_SCOPE_ORDER,
        steps: [],
        storeId: 'store',
        updatedAt: new Date('2026-12-01T00:00:00.000Z'),
      })),
      totals: undefined,
    };
  }
}
