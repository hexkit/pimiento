import { TaxClassNotFoundError } from '../../../taxClasses/application/models/TaxClassNotFoundError.js';
import { collectTaxZoneIds } from '../../../taxConditions/domain/calculations/collectTaxZoneIds.js';
import { TaxRequirementNotFoundError } from '../../../taxRequirements/application/models/TaxRequirementNotFoundError.js';
import { TaxZoneNotFoundError } from '../../../taxZones/application/models/TaxZoneNotFoundError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type TaxRuleMatch } from '../../domain/models/TaxRuleMatch.js';

export function assertTaxRuleMatchIds(match: TaxRuleMatch): void {
  if (!match.taxClassIds.every(isUuid)) {
    throw new TaxClassNotFoundError();
  }

  if (!match.taxRequirementIds.every(isUuid)) {
    throw new TaxRequirementNotFoundError();
  }

  if (!collectTaxZoneIds(match.conditions).every(isUuid)) {
    throw new TaxZoneNotFoundError();
  }
}
