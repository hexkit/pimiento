import { type ProductAttributes } from './ProductAttributes.js';

export type ProductAttributesChanges = {
  [TKey in keyof ProductAttributes]: ProductAttributes[TKey] | undefined;
};
