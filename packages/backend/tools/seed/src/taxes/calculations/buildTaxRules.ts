import {
  type CreateTaxRule,
  type TaxCondition,
} from '@pimiento/backend-tax-grpc';

import { requireReference } from '../../references/calculations/requireReference.js';
import { type SeedTaxCondition } from '../models/SeedTaxCondition.js';
import { type SeedTaxRule } from '../models/SeedTaxRule.js';
import { type TaxReferences } from '../models/TaxReferences.js';
import { buildTaxCondition } from './buildTaxCondition.js';

const RANK_GAP: number = 10;

export function buildTaxRules(
  taxId: string,
  rules: readonly SeedTaxRule[],
  { classIdByName, requirementIdByName, zoneIdByName }: TaxReferences,
): CreateTaxRule[] {
  return rules.map((rule: SeedTaxRule, index: number): CreateTaxRule => ({
    match: {
      conditions: rule.conditions.map(
        (condition: SeedTaxCondition): TaxCondition =>
          buildTaxCondition(condition, zoneIdByName),
      ),
      taxClassIds: rule.classNames.map((className: string): string =>
        requireReference(classIdByName, className),
      ),
      taxRequirementIds: rule.requirementNames.map(
        (requirementName: string): string =>
          requireReference(requirementIdByName, requirementName),
      ),
    },
    name: rule.name,
    rank: (index + 1) * RANK_GAP,
    taxId,
    treatment: rule.treatment,
  }));
}
