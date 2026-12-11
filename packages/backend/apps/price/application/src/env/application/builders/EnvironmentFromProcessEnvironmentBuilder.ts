import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';

@injectable()
export class EnvironmentFromProcessEnvironmentBuilder implements Builder<
  Environment,
  [ProcessEnvironment]
> {
  public build(processEnvironment: ProcessEnvironment): Environment {
    return {
      databaseUrl: processEnvironment.PIMIENTO_PRICE_DATABASE_URL,
      grpcHost: processEnvironment.PIMIENTO_PRICE_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_PRICE_GRPC_PORT,
    };
  }
}
