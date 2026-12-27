import { sortTaxesByRelation } from '../../../taxes/domain/calculations/sortTaxesByRelation.js';
import { type TaxSchedule } from '../../../taxSchedules/domain/models/TaxSchedule.js';
import { type Fraction } from '../models/Fraction.js';
import { type TaxableItem } from '../models/TaxableItem.js';
import { type TaxableOrder } from '../models/TaxableOrder.js';
import { type TaxCalculationContext } from '../models/TaxCalculationContext.js';
import { buildFractionFromDecimal } from './buildFractionFromDecimal.js';
import { sumFractions } from './sumFractions.js';

export function buildTaxCalculationContext(
  order: TaxableOrder,
  schedule: TaxSchedule,
): TaxCalculationContext {
  return {
    assumptions: [],
    order,
    orderAmount: sumFractions(
      order.items.map((item: TaxableItem): Fraction =>
        buildFractionFromDecimal(item.amount),
      ),
    ),
    schedule: { ...schedule, taxes: sortTaxesByRelation(schedule.taxes) },
  };
}
