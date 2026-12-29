import 'reflect-metadata';

import { Command } from '@inversifyjs/framework-cqrs';

import { type TaxRuleMatch } from '../../domain/models/TaxRuleMatch.js';
import { type TaxRuleValidity } from '../../domain/models/TaxRuleValidity.js';
import { type TaxTreatment } from '../../domain/models/TaxTreatment.js';

@Command({
  identifier: 'tax.taxRule.update',
})
export class UpdateTaxRuleCommand {
  public readonly id: string;
  public readonly match: TaxRuleMatch | undefined;
  public readonly name: string | undefined;
  public readonly rank: number | undefined;
  public readonly storeId: string;
  public readonly taxId: string | undefined;
  public readonly treatment: TaxTreatment | undefined;
  public readonly validity: TaxRuleValidity | undefined;

  constructor(properties: UpdateTaxRuleCommand) {
    this.id = properties.id;
    this.match = properties.match;
    this.name = properties.name;
    this.rank = properties.rank;
    this.storeId = properties.storeId;
    this.taxId = properties.taxId;
    this.treatment = properties.treatment;
    this.validity = properties.validity;
  }
}
