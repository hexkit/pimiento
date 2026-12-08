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
      databaseUrl: processEnvironment.PIMIENTO_FULFULLMENT_DATABASE_URL,
      grpcHost: processEnvironment.PIMIENTO_FULFULLMENT_GRPC_HOST,
      grpcPort: processEnvironment.PIMIENTO_FULFULLMENT_GRPC_PORT,
    };
  }
}
