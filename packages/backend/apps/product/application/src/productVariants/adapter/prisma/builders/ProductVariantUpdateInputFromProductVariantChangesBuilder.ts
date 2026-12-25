import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { omitUndefined } from '../../../../prisma/adapter/calculations/omitUndefined.js';
import { type ProductVariantChanges } from '../../../application/models/ProductVariantChanges.js';
import { buildOptionsKey } from '../../../domain/calculations/buildOptionsKey.js';

export class ProductVariantUpdateInputFromProductVariantChangesBuilder implements Builder<
  Prisma.ProductVariantUncheckedUpdateInput,
  [ProductVariantChanges]
> {
  public build(
    changes: ProductVariantChanges,
  ): Prisma.ProductVariantUncheckedUpdateInput {
    return {
      ...omitUndefined({
        barcode: changes.barcode,
        ean: changes.ean,
        height: changes.height,
        hs_code: changes.hsCode,
        length: changes.length,
        material: changes.material,
        mid_code: changes.midCode,
        options_key:
          changes.optionValues === undefined
            ? undefined
            : buildOptionsKey(changes.optionValues),
        origin_country: changes.originCountry,
        rank: changes.rank,
        sku: changes.sku,
        thumbnail: changes.thumbnail,
        title: changes.title,
        upc: changes.upc,
        weight: changes.weight,
        width: changes.width,
      }),
      updated_at: new Date(),
    };
  }
}
