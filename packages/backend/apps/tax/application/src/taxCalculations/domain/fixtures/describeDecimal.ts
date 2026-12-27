import { type Decimal } from '../../../decimals/domain/models/Decimal.js';

export function describeDecimal({ decimals, value }: Decimal): string {
  const digits: string = (value < 0n ? -value : value)
    .toString()
    .padStart(decimals + 1, '0');
  const units: string = digits.slice(0, digits.length - decimals);

  return `${value < 0n ? '-' : ''}${units}${
    decimals === 0 ? '' : `.${digits.slice(-decimals)}`
  }`;
}
