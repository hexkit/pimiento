import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type FulfillmentGrpcEnvironment } from '../models/FulfillmentGrpcEnvironment.js';
import { type FulfillmentGrpcProcessEnvironment } from '../models/FulfillmentGrpcProcessEnvironment.js';
import { fulfillmentGrpcProcessEnvironmentSchema } from '../schemas/fulfillmentGrpcProcessEnvironmentSchema.js';

@injectable()
export class FulfillmentGrpcEnvironmentFromProcessEnvironmentBuilder implements Builder<
  FulfillmentGrpcEnvironment,
  [FulfillmentGrpcProcessEnvironment]
> {
  public build(
    processEnvironment: FulfillmentGrpcProcessEnvironment,
  ): FulfillmentGrpcEnvironment {
    return parseEnvironment(
      fulfillmentGrpcProcessEnvironmentSchema,
      processEnvironment,
    );
  }
}
