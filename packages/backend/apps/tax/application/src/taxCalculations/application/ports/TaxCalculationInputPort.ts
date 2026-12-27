import 'reflect-metadata';
import 'reflect-metadata';

import { type QueryBus } from '@inversifyjs/framework-cqrs';
import { queryBusIdentifier } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
import { type TaxCalculation } from '../../domain/models/TaxCalculation.js';
import { CalculateTaxesQuery } from '../models/CalculateTaxesQuery.js';
@injectable()
export class TaxCalculationInputPort {
  readonly #queryBus: QueryBus;

  constructor(
    @inject(queryBusIdentifier)
    queryBus: QueryBus,
  ) {
    this.#queryBus = queryBus;
  }

  public async calculate(
    storeId: string,
    order: TaxableOrder,
  ): Promise<TaxCalculation> {
    return this.#queryBus.send<TaxCalculation>(
      new CalculateTaxesQuery({ order, storeId }),
    );
  }
}
