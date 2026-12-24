import { type ShippingOptionPrice } from '@pimiento/backend-http';

type PriceAmount = Pick<ShippingOptionPrice, 'decimals' | 'value'>;

const PRICE_AMOUNT_PATTERN: RegExp =
  /^(?<whole>\d+)(?:\.(?<fraction>\d{1,8}))?$/;

export function parsePriceAmount(text: string): PriceAmount | undefined {
  const match: RegExpExecArray | null = PRICE_AMOUNT_PATTERN.exec(text.trim());

  if (match === null) {
    return undefined;
  }

  const whole: string = match.groups?.['whole'] ?? '';
  const fraction: string = match.groups?.['fraction'] ?? '';
  const value: number = Number(`${whole}${fraction}`);

  return Number.isSafeInteger(value)
    ? { decimals: fraction.length, value }
    : undefined;
}
