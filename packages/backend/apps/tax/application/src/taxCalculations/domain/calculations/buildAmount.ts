import { type Decimal } from '../../../decimals/domain/models/Decimal.js';
import { TaxableOrderInvalidError } from '../models/TaxableOrderInvalidError.js';

const AMOUNT_BITS: number = 64;

/** An amount of the answer. Decimals travel as signed integers of 64 bits. */
export function buildAmount(value: bigint, decimals: number): Decimal {
  if (BigInt.asIntN(AMOUNT_BITS, value) !== value) {
    throw new TaxableOrderInvalidError();
  }

  return { decimals, value };
}
