import { randomUUID } from 'node:crypto';

const HEXADECIMAL_RADIX: number = 16;
const HYPHEN_PATTERN: RegExp = /-/g;
const LETTERS: string = 'abcdefghijklmnop';

function readHexadecimalDigitLetter(digit: string): string {
  return LETTERS.charAt(Number.parseInt(digit, HEXADECIMAL_RADIX));
}

export function buildScenarioCurrencyCode(): string {
  return Array.from(
    randomUUID().replace(HYPHEN_PATTERN, ''),
    readHexadecimalDigitLetter,
  ).join('');
}
