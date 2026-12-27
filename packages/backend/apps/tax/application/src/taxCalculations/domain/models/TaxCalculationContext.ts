import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { type Fraction } from './Fraction.js';
import { type TaxableOrder } from './TaxableOrder.js';
import { type TaxAssumption } from './TaxAssumption.js';

export interface TaxCalculationContext {
  assumptions: readonly TaxAssumption[];
  order: TaxableOrder;
  orderAmount: Fraction;
  schedule: TaxSchedule;
}
