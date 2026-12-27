import { TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type Tax } from '../../domain/models/Tax.js';
import { TaxEffect } from '../../domain/models/TaxEffect.js';
import { TaxRoundingLevel } from '../../domain/models/TaxRoundingLevel.js';
import { TaxRoundingMode } from '../../domain/models/TaxRoundingMode.js';
import { type TaxToCreate } from '../models/TaxToCreate.js';
import { UpdateTaxCommand } from '../models/UpdateTaxCommand.js';
import { TaxFixtures } from './TaxFixtures.js';

function buildToCreate(tax: Tax): TaxToCreate {
  return {
    effect: tax.effect,
    isNeverIncluded: tax.isNeverIncluded,
    name: tax.name,
    place: tax.place,
    relations: tax.relations,
    rounding: tax.rounding,
    scope: tax.scope,
    taxZoneId: tax.taxZoneId,
  };
}

export class TaxCommandFixtures {
  public static get anotherToCreate(): TaxToCreate {
    return buildToCreate(TaxFixtures.another);
  }

  public static get anyToCreate(): TaxToCreate {
    return buildToCreate(TaxFixtures.any);
  }

  public static get anyUpdate(): UpdateTaxCommand {
    return TaxCommandFixtures.buildUpdate({});
  }

  public static get toCreateWithRelation(): TaxToCreate {
    return buildToCreate(TaxFixtures.withRelation);
  }

  public static get withoutChanges(): UpdateTaxCommand {
    return TaxCommandFixtures.buildUpdate({
      effect: undefined,
      isNeverIncluded: undefined,
      name: undefined,
      place: undefined,
      rounding: undefined,
      taxZoneId: undefined,
    });
  }

  public static buildUpdate(
    properties: Partial<UpdateTaxCommand>,
  ): UpdateTaxCommand {
    return new UpdateTaxCommand({
      effect: TaxEffect.withhold,
      id: TaxFixtures.any.id,
      isNeverIncluded: true,
      name: 'IRPF',
      place: TaxPlace.origin,
      relations: undefined,
      rounding: {
        level: TaxRoundingLevel.order,
        mode: TaxRoundingMode.down,
      },
      storeId: TaxFixtures.any.storeId,
      taxZoneId: TaxFixtures.any.taxZoneId,
      ...properties,
    });
  }
}
