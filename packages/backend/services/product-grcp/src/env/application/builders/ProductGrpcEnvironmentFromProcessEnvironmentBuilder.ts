import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type ProductGrpcEnvironment } from '../models/ProductGrpcEnvironment.js';
import { type ProductGrpcProcessEnvironment } from '../models/ProductGrpcProcessEnvironment.js';
import { productGrpcProcessEnvironmentSchema } from '../schemas/productGrpcProcessEnvironmentSchema.js';

@injectable()
export class ProductGrpcEnvironmentFromProcessEnvironmentBuilder implements Builder<
  ProductGrpcEnvironment,
  [ProductGrpcProcessEnvironment]
> {
  public build(
    processEnvironment: ProductGrpcProcessEnvironment,
  ): ProductGrpcEnvironment {
    return parseEnvironment(
      productGrpcProcessEnvironmentSchema,
      processEnvironment,
    );
  }
}
