import { type EffectiveTaxClass } from '@pimiento/backend-http';

import { type E2eWorld } from '../../scenarios/world/E2eWorld.js';

export function buildEffectiveTaxClass(
  world: E2eWorld,
  taxClassAlias: string,
  productCategoryAlias: string,
): EffectiveTaxClass {
  return {
    productCategoryId: world.resources.require(
      'productCategory',
      productCategoryAlias,
    ).id,
    taxClassId: world.resources.require('taxClass', taxClassAlias).id,
  };
}
