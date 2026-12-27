import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type TaxGrpcEnvironment } from '../models/TaxGrpcEnvironment.js';
import { type TaxGrpcProcessEnvironment } from '../models/TaxGrpcProcessEnvironment.js';
import { taxGrpcProcessEnvironmentSchema } from '../schemas/taxGrpcProcessEnvironmentSchema.js';

@injectable()
export class TaxGrpcEnvironmentFromProcessEnvironmentBuilder implements Builder<
  TaxGrpcEnvironment,
  [TaxGrpcProcessEnvironment]
> {
  public build(
    processEnvironment: TaxGrpcProcessEnvironment,
  ): TaxGrpcEnvironment {
    return parseEnvironment(
      taxGrpcProcessEnvironmentSchema,
      processEnvironment,
    );
  }
}
