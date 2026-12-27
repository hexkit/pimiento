import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type TaxPlace } from '../../../taxConditions/domain/models/TaxPlace.js';
import { type TaxEffect } from '../../domain/models/TaxEffect.js';
import { type TaxRelation } from '../../domain/models/TaxRelation.js';
import { type TaxRounding } from '../../domain/models/TaxRounding.js';

@Command({
  identifier: 'tax.tax.update',
})
export class UpdateTaxCommand {
  public readonly effect: TaxEffect | undefined;
  public readonly id: string;
  public readonly isNeverIncluded: boolean | undefined;
  public readonly name: string | undefined;
  public readonly place: TaxPlace | undefined;
  public readonly relations: readonly TaxRelation[] | undefined;
  public readonly rounding: TaxRounding | undefined;
  public readonly storeId: string;
  public readonly taxZoneId: string | undefined;

  constructor(properties: UpdateTaxCommand) {
    this.effect = properties.effect;
    this.id = properties.id;
    this.isNeverIncluded = properties.isNeverIncluded;
    this.name = properties.name;
    this.place = properties.place;
    this.relations = properties.relations;
    this.rounding = properties.rounding;
    this.storeId = properties.storeId;
    this.taxZoneId = properties.taxZoneId;
  }
}
