import { type AddressField } from '../models/AddressField.ts';
import { type AddressKind } from '../models/AddressKind.ts';

/** One form can have both addresses. */
export function buildAddressFieldName(
  kind: AddressKind,
  field: AddressField,
): string {
  return `${kind}.${field}`;
}
