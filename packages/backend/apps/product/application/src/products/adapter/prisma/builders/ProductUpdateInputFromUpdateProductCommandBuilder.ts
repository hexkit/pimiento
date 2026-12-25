import { type Builder } from '@pimiento/backend-patterns';

import { type Prisma } from '../../../../generated/prisma/client.js';
import { omitUndefined } from '../../../../prisma/adapter/calculations/omitUndefined.js';
import { type UpdateProductCommand } from '../../../application/models/UpdateProductCommand.js';

export class ProductUpdateInputFromUpdateProductCommandBuilder implements Builder<
  Prisma.ProductUncheckedUpdateInput,
  [UpdateProductCommand]
> {
  public build(
    command: UpdateProductCommand,
  ): Prisma.ProductUncheckedUpdateInput {
    return {
      ...omitUndefined({
        description: command.description,
        handle: command.handle,
        height: command.height,
        hs_code: command.hsCode,
        length: command.length,
        material: command.material,
        mid_code: command.midCode,
        origin_country: command.originCountry,
        shipping_profile_id: command.shippingProfileId,
        status: command.status,
        subtitle: command.subtitle,
        thumbnail: command.thumbnail,
        title: command.title,
        type_id: command.typeId,
        weight: command.weight,
        width: command.width,
      }),
      updated_at: new Date(),
    };
  }
}
