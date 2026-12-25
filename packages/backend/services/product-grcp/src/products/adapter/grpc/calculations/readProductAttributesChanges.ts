import { type ProductAttributesChanges } from '@pimiento/backend-product-application';

import { type ProductAttributesChangesMessage } from '../models/ProductAttributesChangesMessage.js';
import { readNullable } from './readNullable.js';

export function readProductAttributesChanges(
  message: ProductAttributesChangesMessage,
): ProductAttributesChanges {
  return {
    height: readNullable(message.height),
    hsCode: readNullable(message.hsCode),
    length: readNullable(message.length),
    material: readNullable(message.material),
    midCode: readNullable(message.midCode),
    originCountry: readNullable(message.originCountry),
    weight: readNullable(message.weight),
    width: readNullable(message.width),
  };
}
