import { type TaxClassToCreate } from '../models/TaxClassToCreate.js';
import { UpdateTaxClassCommand } from '../models/UpdateTaxClassCommand.js';
import { TaxClassFixtures } from './TaxClassFixtures.js';

export class TaxClassCommandFixtures {
  public static get anotherToCreate(): TaxClassToCreate {
    return { name: TaxClassFixtures.another.name };
  }

  public static get anyToCreate(): TaxClassToCreate {
    return { name: TaxClassFixtures.any.name };
  }

  public static get anyUpdate(): UpdateTaxClassCommand {
    return TaxClassCommandFixtures.buildUpdate({});
  }

  public static get withoutChanges(): UpdateTaxClassCommand {
    return TaxClassCommandFixtures.buildUpdate({ name: undefined });
  }

  public static buildUpdate(
    properties: Partial<UpdateTaxClassCommand>,
  ): UpdateTaxClassCommand {
    return new UpdateTaxClassCommand({
      id: TaxClassFixtures.any.id,
      name: 'Magazines',
      storeId: TaxClassFixtures.any.storeId,
      ...properties,
    });
  }
}
