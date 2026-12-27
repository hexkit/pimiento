import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import {
  type TaxSchedulePersistenceOutputPort,
  taxSchedulePersistenceOutputPortIdentifier,
} from '../../../taxSchedules/application/ports/TaxSchedulePersistenceOutputPort.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { calculateTaxes } from '../../domain/calculations/calculateTaxes.js';
import { isValidTaxableOrder } from '../../domain/calculations/isValidTaxableOrder.js';
import { normalizeTaxableOrder } from '../../domain/calculations/normalizeTaxableOrder.js';
import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
import { TaxableOrderInvalidError } from '../../domain/models/TaxableOrderInvalidError.js';
import { type TaxCalculation } from '../../domain/models/TaxCalculation.js';
import { checkTaxReferences } from '../calculations/checkTaxReferences.js';
import { CalculateTaxesQuery } from '../models/CalculateTaxesQuery.js';

@QueryHandler({
  query: CalculateTaxesQuery,
})
@injectable()
export class CalculateTaxesQueryHandler implements CqrsQueryHandler<
  CalculateTaxesQuery,
  TaxCalculation
> {
  readonly #taxSchedulePersistenceOutputPort: TaxSchedulePersistenceOutputPort;

  constructor(
    @inject(taxSchedulePersistenceOutputPortIdentifier)
    taxSchedulePersistenceOutputPort: TaxSchedulePersistenceOutputPort,
  ) {
    this.#taxSchedulePersistenceOutputPort = taxSchedulePersistenceOutputPort;
  }

  public async handle(query: CalculateTaxesQuery): Promise<TaxCalculation> {
    if (!isUuid(query.storeId) || !isValidTaxableOrder(query.order)) {
      throw new TaxableOrderInvalidError();
    }

    const order: TaxableOrder = normalizeTaxableOrder(query.order);
    const storeId: string = query.storeId.toLowerCase();
    const schedule: TaxSchedule =
      (await this.#taxSchedulePersistenceOutputPort.findOne({
        filters: { storeIds: [storeId] },
        validOn: order.taxableOn,
      })) ?? {
        storeId,
        taxClassIds: [],
        taxes: [],
        taxRequirements: [],
        taxRules: [],
        taxZones: [],
      };

    checkTaxReferences(order, schedule);

    return calculateTaxes(order, schedule);
  }
}
