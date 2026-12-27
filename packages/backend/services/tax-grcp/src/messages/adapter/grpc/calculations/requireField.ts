import { TaxMessageInvalidError } from '../models/TaxMessageInvalidError.js';

export function requireField<TValue>(value: TValue | undefined): TValue {
  if (value === undefined) {
    throw new TaxMessageInvalidError();
  }

  return value;
}
