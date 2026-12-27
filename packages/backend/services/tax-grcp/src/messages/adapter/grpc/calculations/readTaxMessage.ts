import { TaxMessageInvalidError } from '../models/TaxMessageInvalidError.js';

/** Fails with the error of the entity that the message is about. */
export function readTaxMessage<TValue>(
  read: () => TValue,
  errorClass: new (cause: unknown) => Error,
): TValue {
  try {
    return read();
  } catch (error: unknown) {
    throw TaxMessageInvalidError.is(error) ? new errorClass(error) : error;
  }
}
