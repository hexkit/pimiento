import 'reflect-metadata';
import 'reflect-metadata';

import { Query } from '@inversifyjs/framework-cqrs';

import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
@Query({
  identifier: 'tax.taxCalculation.calculate',
})
export class CalculateTaxesQuery {
  public readonly order: TaxableOrder;
  public readonly storeId: string;

  constructor(properties: CalculateTaxesQuery) {
    this.order = properties.order;
    this.storeId = properties.storeId;
  }
}
