import { parseEnvironment } from '@pimiento/backend-env';
import { type Builder } from '@pimiento/backend-patterns';
import { injectable } from 'inversify';

import { type Environment } from '../models/Environment.js';
import { type ProcessEnvironment } from '../models/ProcessEnvironment.js';
import { processEnvironmentSchema } from '../schemas/processEnvironmentSchema.js';

@injectable()
export class EnvironmentFromProcessEnvironmentBuilder implements Builder<
  Environment,
  [ProcessEnvironment]
> {
  public build(processEnvironment: ProcessEnvironment): Environment {
    return parseEnvironment(processEnvironmentSchema, processEnvironment);
  }
}
