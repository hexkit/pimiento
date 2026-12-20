import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type StoreGrpcEnvironment } from '../models/StoreGrpcEnvironment.js';
import { type StoreGrpcProcessEnvironment } from '../models/StoreGrpcProcessEnvironment.js';
import { storeGrpcProcessEnvironmentSchema } from '../schemas/storeGrpcProcessEnvironmentSchema.js';

@injectable()
export class StoreGrpcEnvironmentFromProcessEnvironmentBuilder implements Builder<
  StoreGrpcEnvironment,
  [StoreGrpcProcessEnvironment]
> {
  public build(
    processEnvironment: StoreGrpcProcessEnvironment,
  ): StoreGrpcEnvironment {
    return parseEnvironment(
      storeGrpcProcessEnvironmentSchema,
      processEnvironment,
    );
  }
}
