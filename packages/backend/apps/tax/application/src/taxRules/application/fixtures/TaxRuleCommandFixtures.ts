import { type TaxRule } from '../../domain/models/TaxRule.js';
import { type TaxRuleToCreate } from '../models/TaxRuleToCreate.js';
import { UpdateTaxRuleCommand } from '../models/UpdateTaxRuleCommand.js';
import { TaxRuleFixtures } from './TaxRuleFixtures.js';

function buildToCreate(taxRule: TaxRule): TaxRuleToCreate {
  return {
    match: taxRule.match,
    name: taxRule.name,
    rank: taxRule.rank,
    taxId: taxRule.taxId,
    treatment: taxRule.treatment,
    validity: taxRule.validity,
  };
}

export class TaxRuleCommandFixtures {
  public static get anotherToCreate(): TaxRuleToCreate {
    return buildToCreate(TaxRuleFixtures.another);
  }

  public static get anyToCreate(): TaxRuleToCreate {
    return buildToCreate(TaxRuleFixtures.any);
  }

  public static get anyUpdate(): UpdateTaxRuleCommand {
    return TaxRuleCommandFixtures.buildUpdate({});
  }

  public static get withoutChanges(): UpdateTaxRuleCommand {
    return TaxRuleCommandFixtures.buildUpdate({
      match: undefined,
      name: undefined,
      rank: undefined,
      validity: undefined,
    });
  }

  public static buildUpdate(
    properties: Partial<UpdateTaxRuleCommand>,
  ): UpdateTaxRuleCommand {
    return new UpdateTaxRuleCommand({
      id: TaxRuleFixtures.any.id,
      match: { conditions: [], taxClassIds: [], taxRequirementIds: [] },
      name: 'Updated',
      rank: 30,
      storeId: TaxRuleFixtures.any.storeId,
      taxId: undefined,
      treatment: undefined,
      validity: { from: '2027-01-01', to: null },
      ...properties,
    });
  }
}
