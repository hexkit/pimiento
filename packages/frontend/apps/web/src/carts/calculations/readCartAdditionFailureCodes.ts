import { readProblemCode } from '../../http/calculations/readProblemCode.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';

export function readCartAdditionFailureCodes(
  value: string | string[] | undefined,
): CartAdditionFailureCode[] {
  return value === undefined
    ? []
    : [...new Set([value].flat().map(readCartAdditionFailureCode))];
}

function readCartAdditionFailureCode(value: string): CartAdditionFailureCode {
  return value === 'addition-in-doubt' ||
    value === 'item-no-longer-waiting' ||
    value === 'unreachable'
    ? value
    : readProblemCode({ code: value });
}
