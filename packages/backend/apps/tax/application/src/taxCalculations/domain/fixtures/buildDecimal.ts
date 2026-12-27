import { type Decimal } from '../../../decimals/domain/models/Decimal.js';

/** The decimal of a text such as 20.80. */
export function buildDecimal(text: string): Decimal {
  const [units, decimals = '']: string[] = text.split('.');

  return {
    decimals: decimals.length,
    value: BigInt(`${units ?? ''}${decimals}`),
  };
}
