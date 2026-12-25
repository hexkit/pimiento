import { type ProductAttributes } from '@pimiento/backend-product-application';

import { type ProductAttributesMessage } from '../models/ProductAttributesMessage.js';

export function readProductAttributes(
  message: ProductAttributesMessage,
): ProductAttributes {
  return {
    height: message.height ?? null,
    hsCode: message.hsCode ?? null,
    length: message.length ?? null,
    material: message.material ?? null,
    midCode: message.midCode ?? null,
    originCountry: message.originCountry ?? null,
    weight: message.weight ?? null,
    width: message.width ?? null,
  };
}
