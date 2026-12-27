import { TaxRequirementActor } from '../../domain/models/TaxRequirementActor.js';
import { type TaxRequirementToCreate } from '../models/TaxRequirementToCreate.js';
import { UpdateTaxRequirementCommand } from '../models/UpdateTaxRequirementCommand.js';
import { TaxRequirementFixtures } from './TaxRequirementFixtures.js';

export class TaxRequirementCommandFixtures {
  public static get anotherToCreate(): TaxRequirementToCreate {
    return {
      name: TaxRequirementFixtures.another.name,
      scope: TaxRequirementFixtures.another.scope,
      steps: TaxRequirementFixtures.another.steps,
    };
  }

  public static get anyToCreate(): TaxRequirementToCreate {
    return {
      name: TaxRequirementFixtures.any.name,
      scope: TaxRequirementFixtures.any.scope,
      steps: TaxRequirementFixtures.any.steps,
    };
  }

  public static get anyUpdate(): UpdateTaxRequirementCommand {
    return TaxRequirementCommandFixtures.buildUpdate({});
  }

  public static get withoutChanges(): UpdateTaxRequirementCommand {
    return TaxRequirementCommandFixtures.buildUpdate({
      name: undefined,
      steps: undefined,
    });
  }

  public static buildUpdate(
    properties: Partial<UpdateTaxRequirementCommand>,
  ): UpdateTaxRequirementCommand {
    return new UpdateTaxRequirementCommand({
      id: TaxRequirementFixtures.any.id,
      name: 'Recognition by the tax agency',
      steps: [
        {
          actor: TaxRequirementActor.store,
          instructions: null,
          name: 'Check the resolution',
        },
      ],
      storeId: TaxRequirementFixtures.any.storeId,
      ...properties,
    });
  }
}
