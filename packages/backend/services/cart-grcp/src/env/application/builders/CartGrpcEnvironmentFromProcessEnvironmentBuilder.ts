import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type CartGrpcEnvironment } from '../models/CartGrpcEnvironment.js';
import { type CartGrpcProcessEnvironment } from '../models/CartGrpcProcessEnvironment.js';
import { cartGrpcProcessEnvironmentSchema } from '../schemas/cartGrpcProcessEnvironmentSchema.js';

@injectable()
export class CartGrpcEnvironmentFromProcessEnvironmentBuilder implements Builder<
  CartGrpcEnvironment,
  [CartGrpcProcessEnvironment]
> {
  public build(
    processEnvironment: CartGrpcProcessEnvironment,
  ): CartGrpcEnvironment {
    return parseEnvironment(
      cartGrpcProcessEnvironmentSchema,
      processEnvironment,
    );
  }
}
