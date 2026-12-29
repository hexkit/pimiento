import { type EffectiveTaxClass as HttpEffectiveTaxClass } from '@pimiento/backend-http';
import { type EffectiveTaxClass } from '@pimiento/backend-product-grpc';

export function buildHttpEffectiveTaxClass(
  effectiveTaxClass: EffectiveTaxClass | undefined,
): HttpEffectiveTaxClass | null {
  return effectiveTaxClass === undefined
    ? null
    : {
        productCategoryId: effectiveTaxClass.productCategoryId,
        taxClassId: effectiveTaxClass.taxClassId,
      };
}
