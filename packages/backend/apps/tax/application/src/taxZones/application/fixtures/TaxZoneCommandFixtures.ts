import { TaxZoneAreaFixtures } from '../../domain/fixtures/TaxZoneAreaFixtures.js';
import { type TaxZoneToCreate } from '../models/TaxZoneToCreate.js';
import { UpdateTaxZoneCommand } from '../models/UpdateTaxZoneCommand.js';
import { TaxZoneFixtures } from './TaxZoneFixtures.js';

export class TaxZoneCommandFixtures {
  public static get anotherToCreate(): TaxZoneToCreate {
    return {
      areas: TaxZoneFixtures.another.areas,
      name: TaxZoneFixtures.another.name,
    };
  }

  public static get anyToCreate(): TaxZoneToCreate {
    return {
      areas: TaxZoneFixtures.any.areas,
      name: TaxZoneFixtures.any.name,
    };
  }

  public static get anyUpdate(): UpdateTaxZoneCommand {
    return TaxZoneCommandFixtures.buildUpdate({});
  }

  public static get withoutChanges(): UpdateTaxZoneCommand {
    return TaxZoneCommandFixtures.buildUpdate({
      areas: undefined,
      name: undefined,
    });
  }

  public static buildUpdate(
    properties: Partial<UpdateTaxZoneCommand>,
  ): UpdateTaxZoneCommand {
    return new UpdateTaxZoneCommand({
      areas: [TaxZoneAreaFixtures.any],
      id: TaxZoneFixtures.any.id,
      name: 'Spain',
      storeId: TaxZoneFixtures.any.storeId,
      ...properties,
    });
  }
}
