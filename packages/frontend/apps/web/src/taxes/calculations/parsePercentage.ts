import { type TaxDecimal } from '@pimiento/backend-http';

const PERCENTAGE_DECIMALS: number = 2;
const PERCENTAGE_PATTERN: RegExp = /^(?<whole>\d+)(?:\.(?<fraction>\d{1,6}))?$/;

export function parsePercentage(text: string): TaxDecimal | undefined {
  const match: RegExpExecArray | null = PERCENTAGE_PATTERN.exec(text.trim());

  if (match === null) {
    return undefined;
  }

  const whole: string = match.groups?.['whole'] ?? '';
  const fraction: string = match.groups?.['fraction'] ?? '';
  const value: number = Number(`${whole}${fraction}`);

  return Number.isSafeInteger(value)
    ? { decimals: fraction.length + PERCENTAGE_DECIMALS, value }
    : undefined;
}
