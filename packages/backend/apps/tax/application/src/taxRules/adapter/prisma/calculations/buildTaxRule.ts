import {
  type TaxRuleTaxClass as PrismaTaxRuleTaxClass,
  type TaxRuleTaxRequirement as PrismaTaxRuleTaxRequirement,
} from '../../../../generated/prisma/client.js';
import { taxConditionsSchema } from '../../../../taxConditions/adapter/prisma/schemas/taxConditionsSchema.js';
import { type TaxRule } from '../../../domain/models/TaxRule.js';
import { type PrismaTaxRuleWithReferences } from '../models/PrismaTaxRuleWithReferences.js';
import { taxTreatmentSchema } from '../schemas/taxTreatmentSchema.js';

export function buildTaxRule(taxRule: PrismaTaxRuleWithReferences): TaxRule {
  return {
    createdAt: taxRule.created_at,
    id: taxRule.id,
    match: {
      conditions: taxConditionsSchema.parse(taxRule.conditions),
      taxClassIds: taxRule.taxClasses.map(
        (taxClass: PrismaTaxRuleTaxClass): string => taxClass.tax_class_id,
      ),
      taxRequirementIds: taxRule.taxRequirements.map(
        (taxRequirement: PrismaTaxRuleTaxRequirement): string =>
          taxRequirement.tax_requirement_id,
      ),
    },
    name: taxRule.name,
    rank: Number(taxRule.rank),
    storeId: taxRule.store_id,
    taxId: taxRule.tax_id,
    treatment: taxTreatmentSchema.parse(taxRule.treatment),
    updatedAt: taxRule.updated_at,
    validity: { from: taxRule.valid_from, to: taxRule.valid_to },
  };
}
