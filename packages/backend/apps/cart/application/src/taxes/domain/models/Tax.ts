import { type Decimal } from './Decimal.js';
import { type TaxEffect } from './TaxEffect.js';
import { type UntaxedTreatment } from './UntaxedTreatment.js';

/** Both amounts have the decimals of the currency. */
export interface Tax {
  readonly amount: Decimal;
  readonly effect: TaxEffect;
  /** Whether the prices contain it. */
  readonly isIncluded: boolean;
  readonly name: string;
  /** Neither the rate nor the treatment is set for a fixed amount. */
  readonly rate: Decimal | null;
  readonly taxableAmount: Decimal;
  readonly taxId: string;
  readonly untaxed: UntaxedTreatment | null;
}
