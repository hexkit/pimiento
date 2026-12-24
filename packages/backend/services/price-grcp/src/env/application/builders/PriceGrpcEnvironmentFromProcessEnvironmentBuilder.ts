import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type PriceGrpcEnvironment } from '../models/PriceGrpcEnvironment.js';
import { type PriceGrpcProcessEnvironment } from '../models/PriceGrpcProcessEnvironment.js';
import { priceGrpcProcessEnvironmentSchema } from '../schemas/priceGrpcProcessEnvironmentSchema.js';

@injectable()
export class PriceGrpcEnvironmentFromProcessEnvironmentBuilder implements Builder<
  PriceGrpcEnvironment,
  [PriceGrpcProcessEnvironment]
> {
  public build(
    processEnvironment: PriceGrpcProcessEnvironment,
  ): PriceGrpcEnvironment {
    return parseEnvironment(
      priceGrpcProcessEnvironmentSchema,
      processEnvironment,
    );
  }
}
