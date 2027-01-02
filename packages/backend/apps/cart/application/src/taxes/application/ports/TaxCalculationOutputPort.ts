import { type ServiceIdentifier } from 'inversify';

import { type TaxableOrder } from '../../domain/models/TaxableOrder.js';
import { type TaxCalculation } from '../../domain/models/TaxCalculation.js';

export const taxCalculationOutputPortIdentifier: ServiceIdentifier<TaxCalculationOutputPort> =
  Symbol.for('cart.TaxCalculationOutputPort');

export interface TaxCalculationOutputPort {
  /** The taxes of a consumer who meets no tax requirement. */
  calculate(order: TaxableOrder, deadline: Date): Promise<TaxCalculation>;
}
